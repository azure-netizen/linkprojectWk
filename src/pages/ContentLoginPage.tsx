/**
 * ContentLoginPage Component
 * -----------------------------------------
 * Handles:
 * - Mobile number login
 * - OTP verification
 * - Training selection
 * - Content redirection based on login type
 * - Learning tracking & audit trail
 */
import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { useTranslation } from "../hooks/useTranslation";
import { API_BASE, litteraApi } from '../api/litteraApi'
import { LoaderOverlay } from '../components/LoaderOverlay'
import { TrainingModal } from '../components/TrainingModal'
import { VerificationModal } from '../components/VerificationModal'
import type { ContentDetail, TrainingItem } from '../types/littera'
import { getItemWithExpiry, setItemWithExpiry } from '../utils/localStorage'
import Dashboard from '../pages/dashboard'


/**
 * Get URL query parameter
 */
const getSearchParam = (key: string) => new URLSearchParams(window.location.search).get(key)

/**
 * Generate random GUID
 */
function guid() {
  const s4 = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1)
  return `${s4()}${s4()}-${s4()}-${s4()}-${s4()}-${s4()}${s4()}${s4()}`
}

/**
 * Returns current date-time in yyyy-MM-dd HH:mm:ss format
 */
function getCurrentDateTime() {
  const now = new Date()
  const yyyy = now.getFullYear()
  const MM = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  return `${yyyy}-${MM}-${dd} ${hh}:${mm}:${ss}`
}

/**
 * Detect file type from file path
 */
function getFileType(filePath: string) {
  if (!filePath) {
    return null
  }

  const decoded = decodeURIComponent(filePath)
  const fileName = decoded.split('/').pop()?.split('\\').pop() ?? ''
  const ext = fileName.split('.').pop()?.toLowerCase()

  if (!ext) {
    return 'unknown'
  }
  if (['html', 'htm'].includes(ext)) {
    return 'html'
  }
  if (ext === 'pdf') {
    return 'pdf'
  }
  if (['ppt', 'pptx'].includes(ext)) {
    return 'ppt'
  }
  if (['mp4', 'mov', 'wmv', 'avi', 'mkv', 'flv', 'webm'].includes(ext)) {
    return 'video'
  }

  return 'unknown'
}

  /* =========================================================
     STATE MANAGEMENT
  ========================================================= */
export function ContentLoginPage() {
  const [mobileNumber, setMobileNumber] = useState('')
  const [agencyId, setAgencyId] = useState('')
  const [userId, setUserId] = useState('')
  const [reactBasePath, setReactBasePath] = useState('')
  const [trainingOptions, setTrainingOptions] = useState<TrainingItem[]>([])
  const [selectedTrainingId, setSelectedTrainingId] = useState('')
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', ''])
  const [showVerificationModal, setShowVerificationModal] = useState(true)
  const [showTrainingModal, setShowTrainingModal] = useState(false)
  const [showOtpSection, setShowOtpSection] = useState(false)
  const [showOtpSentMessage, setShowOtpSentMessage] = useState(false)
  const [loaderVisible, setLoaderVisible] = useState(false)
  const [resendCountdown, setResendCountdown] = useState(0)
  const [isPageExpired, setIsPageExpired] = useState(false)
  const timerRef = useRef<number | null>(null)
  const otpRefs = useRef<Array<HTMLInputElement | null>>([])
  const { translations } = useTranslation();
  const [selectedContent, setSelectedContent] = useState<ContentDetail | null>(null)
  const [showDashboard, setShowDashboard] = useState(false)

   /* =========================================================
     OTP TIMER LOGIC
  ========================================================= */

  /**
   * Stop OTP countdown timer
   */
  const stopOtpTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  /**
   * Start 60-second resend OTP countdown
   */
  const startResendOtpTimer = () => {
    stopOtpTimer()
    setResendCountdown(60)
    timerRef.current = window.setInterval(() => {
      setResendCountdown((prev) => {
        if (prev <= 1) {
          stopOtpTimer()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  /* =========================================================
     USER LOGIN FLOW
  ========================================================= */

  /**
   * Handle "Next" button click
   * - Validate mobile
   * - Fetch user info
   * - Store in localStorage
   * - Fetch trainings
   */
  const getReactPath = async () => {
    try {
      const response = await litteraApi.getReactConfig()
      setReactBasePath(response.REACT_APP_LOGOUT_PATH ?? '')
    } catch {
      setReactBasePath('')
    }
  }

  const checkAndUpdateFirstLogin = async (participantId: string) => {
    try {
      const isFirstLogin = await litteraApi.checkFirstLogin(participantId)
      if (!isFirstLogin) {
        await saveUserLogData()
      }
    } catch {
      // noop
    }
  }

  const saveUserTrack = async (currentUserId: string) => {
    const eventData = {
      tyat_userid: currentUserId,
      tyat_page_name: 'Change Password',
      tyat_event_name: 'Onload Change Password',
      tyat_recordid: '',
    }
    try {
      await litteraApi.saveAuditTrail(eventData)
    } catch {
      // noop
    }
  }

  const saveUserLogData = async () => {
    if (!userId) {
      return
    }
    try {
      await litteraApi.saveUserLog(userId)
      await saveUserTrack(userId)
    } catch {
      // noop
    }
  }

  const saveLearningTime = async (contentId: string, currentAgencyId: string, currentTtpaiId: string) => {
    const eventData = {
      tplt_Id: guid(),
      tplt_ttsam_id: contentId,
      tplt_ttpai_id: currentTtpaiId,
      tplt_learning_time: 0,
      tplt_createdon: getCurrentDateTime(),
      tplt_createdby: currentAgencyId,
    }
    try {
      await litteraApi.saveLearningTime(eventData)
    } catch {
      // noop
    }
  }

  const saveActivityCompletion = async (
    currentTrainingId: string,
    currentSessionId: string,
    contentId: string,
    currentAgencyId: string,
  ) => {
    const body = {
      session_Content_Status: [
        {
          sessionid: currentSessionId,
          ttsam_id: contentId,
          is_completed: 1,
        },
      ],
    }
    try {
      await litteraApi.saveActivityCompletion(currentAgencyId, currentTrainingId, currentSessionId, body)
    } catch {
      // noop
    }
  }

  const openActivity = async (
    path: string,
    currentTrainingId: string,
    currentAgencyId: string,
    currentTtpaiId: string,
    currentSessionId: string,
  ) => {
    const contentId = getSearchParam('ttsam_id')
    if (!contentId) {
      return
    }
    const baseurl = API_BASE
    try {
      const token = await litteraApi.generateActivityToken({
        trainingId: currentTrainingId,
        contentId,
        apiPath: baseurl,
        userId: currentAgencyId,
        ttpaiId: currentTtpaiId,
      })
      await saveActivityCompletion(currentTrainingId, currentSessionId, contentId, currentAgencyId)
      window.location.href = `${path}?baseurl=${baseurl}&token=${token}`
    } catch {
      alert(translations.unexpected_error)
    }
  }

  // const openParticularContent = async (
  //   content: ContentDetail,
  //   currentAgencyId: string,
  //   currentTrainingId: string,
  //   currentTtpaiId: string,
  //   currentSessionId: string,
  // ) => {
  //   const cleanBasePath = reactBasePath.endsWith('/')
  //     ? reactBasePath.substring(0, reactBasePath.length - 1)
  //     : reactBasePath

  //   if (content.sessionAttachmentType === '4') {
  //     window.location.href = `${cleanBasePath}/videolearning/${content.ttsam_id}/${currentAgencyId}`
  //     return
  //   }

  //   if (content.sessionAttachmentType === '9') {
  //     const extension = getFileType(content.globalWysiwagText)
  //     if (extension === 'html') {
  //       await openActivity(
  //         content.globalWysiwagText,
  //         currentTrainingId,
  //         currentAgencyId,
  //         currentTtpaiId,
  //         currentSessionId,
  //       )
  //     } else if (extension === 'pdf') {
  //       window.location.href = `${cleanBasePath}/litteraroompdf/${content.ttsam_id}/${currentAgencyId}`
  //     } else if (extension === 'video') {
  //       window.location.href = `${cleanBasePath}/videolearning/${content.ttsam_id}/${currentAgencyId}`
  //     } else if (extension === 'ppt') {
  //       window.location.href = `${cleanBasePath}/litteraroomppt/${content.ttsam_id}/${currentAgencyId}`
  //     }
  //   }
  // }

  const openParticularContent = async (
    content: ContentDetail,
    currentAgencyId: string,
    currentTrainingId: string,
    currentTtpaiId: string,
    currentSessionId: string,
  ) => {
  
    const filePath =
      content.globalWysiwagText || content.globalFilePath || ''
  
    const extension = getFileType(filePath)
  
    if (extension === 'pdf' || extension === 'ppt' || extension === 'video') {
      setSelectedContent(content)
      setShowDashboard(true)   // 🔥 ADD THIS
      return
    }
  
    if (extension === 'html') {
      await openActivity(
        filePath,
        currentTrainingId,
        currentAgencyId,
        currentTtpaiId,
        currentSessionId,
      )
    }
  }

  const getContentDetail = async (
    contentId: string,
    currentAgencyId: string,
    currentTrainingId: string,
    currentTtpaiId: string,
  ) => {
    setLoaderVisible(true)
    try {
      const response = await litteraApi.getContentDetails(contentId, currentAgencyId)
      setLoaderVisible(false)
      if (response.items?.[0]) {
        await openParticularContent(
          response.items[0],
          currentAgencyId,
          currentTrainingId,
          currentTtpaiId,
          response.sessionid,
        )
      }
    } catch {
      setLoaderVisible(false)
    }
  }

  const openPageForType = (type: string, currentAgencyId: string, currentTtpaiId: string) => {
    if (type === '1') {
      window.location.href = `view_more_content_jan_25.html?userid=${currentAgencyId}`
    } else if (type === '2') {
      window.location.href = `certificate.html?ttpai_id=${currentTtpaiId}`
    } else if (type === '3') {
      window.location.href = `view_more_content1.html?userid=${currentAgencyId}`
    }
  }

  /* =========================================================
     CONTENT REDIRECTION LOGIC
  ========================================================= */

  /**
   * Open content/test/assignment based on loginFor query param
   */
  const openPage = async (
    currentAgencyId: string,
    currentUserId: string,
    currentTrainingId: string,
    currentTtpaiId: string,
  ) => {
    const cleanBasePath = reactBasePath.endsWith('/')
      ? reactBasePath.substring(0, reactBasePath.length - 1)
      : reactBasePath
    const loginFor = getSearchParam('loginfor')
    // loginFor cases:
    // 4 → Content
    // 5 → Test
    // 6 → Session Test
    // 7 → Assignment
    // 1,2,3 → Other pages
    const contentId = getSearchParam('ttsam_id')

    if (loginFor === '4' && contentId) {
      await getContentDetail(contentId, currentAgencyId, currentTrainingId, currentTtpaiId)
      await saveLearningTime(contentId, currentAgencyId, currentTtpaiId)
      return
    }

    if (loginFor === '5') {
      const testId = getSearchParam('testid')
      if (testId) {
        window.location.href = `${cleanBasePath}/starttest?trainingid=${currentTrainingId}&agencyId=${currentAgencyId}&userId=${currentUserId}&testType=1&testid=${testId}`
      } else {
        window.location.href = `${cleanBasePath}/starttest?trainingid=${currentTrainingId}&agencyId=${currentAgencyId}&userId=${currentUserId}&testType=1`
      }
      return
    }

    if (loginFor === '6') {
      const selectedSessionId = getSearchParam('sessionid')
      window.location.href = `${cleanBasePath}/starttest?trainingid=${currentTrainingId}&agencyId=${currentAgencyId}&userId=${currentUserId}&testType=3&sessionid=${selectedSessionId ?? ''}`
      return
    }

    if (loginFor === '7') {
      const assignmentId = getSearchParam('assignmentid')
      window.location.href = `${cleanBasePath}/assignmentdetails/${assignmentId}/${currentAgencyId}`
      return
    }

    openPageForType(loginFor ?? '', currentAgencyId, currentTtpaiId)
  }

  const checkContentLearning = async (
    currentAgencyId: string,
    currentUserId: string,
    currentTrainingId: string,
    currentTtpaiId: string,
  ) => {
    const contentId = getSearchParam('ttsam_id')
    if (!contentId) {
      await openPage(currentAgencyId, currentUserId, currentTrainingId, currentTtpaiId)
      return
    }

    try {
      const response = await litteraApi.checkContentLearning(contentId, currentAgencyId)
      if (response.learning_exist) {
        const confirmation = window.confirm(
          translations.already_read
        )
        if (confirmation) {
          await openPage(currentAgencyId, currentUserId, currentTrainingId, currentTtpaiId)
        }
      } else {
        await openPage(currentAgencyId, currentUserId, currentTrainingId, currentTtpaiId)
      }
    } catch {
      alert('An unexpected error occurred.')
    }
  }

  const fetchTtpaiDetails = async (
    currentTrainingId: string,
    currentAgencyId: string,
    currentUserId: string,
  ) => {
    try {
      const data = await litteraApi.getTtpaiDetails(currentTrainingId, currentAgencyId)
      const nextTtpaiId = data?.[0]?.ttpai_id ?? ''
      setShowTrainingModal(false)
      await checkContentLearning(currentAgencyId, currentUserId, currentTrainingId, nextTtpaiId)
    } catch {
      alert('An unexpected error occurred.')
    }
  }

  const openTrainingDiv = async (currentAgencyId: string, currentUserId: string) => {
    setShowVerificationModal(false)
    const trgid = getSearchParam('trainingid')
    if (trgid) {
      const exists = trainingOptions.some((option) => option.trainingid.toUpperCase() === trgid.toUpperCase())
      if (exists) {
        await fetchTtpaiDetails(trgid, currentAgencyId, currentUserId)
      } else {
        alert(translations.not_registered_training)
      }
      return
    }

    setShowTrainingModal(true)
  }

   /**
   * Request OTP from backend
   */
  const requestOtp = async () => {
    setLoaderVisible(true)
    if (!(mobileNumber.length === 10 && /^\d+$/.test(mobileNumber))) {
      setLoaderVisible(false)
      alert(translations.invalid_mobile)
      return
    }

    try {
      await litteraApi.generateOtp(mobileNumber)
      setLoaderVisible(false)
      setShowOtpSection(true)
      setShowOtpSentMessage(true)
      setOtpValues(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
      startResendOtpTimer()
    } catch {
      setLoaderVisible(false)
      alert('Your number is not registered,Please contact to Administrator.')
    }
  }

  const getTrainings = async (currentAgencyId: string, currentUserId: string) => {
    try {
      const data = await litteraApi.getTrainings(currentAgencyId)

      if (data.length === 0) {
        alert('No training is registered for this user')
        return
      }

      setTrainingOptions(data)

      const trgid = getSearchParam('trainingid')
      if (trgid) {
        const exists = data.some((option) => option.trainingid.toUpperCase() === trgid.toUpperCase())
        if (!exists) {
          alert(translations.not_registered_training)
          setLoaderVisible(false)
          return
        }
      }

      const savedMobile = getItemWithExpiry('verified_mobile')
      const savedAgency = getItemWithExpiry('agencyid')

      if (
        savedMobile === mobileNumber &&
        savedAgency === currentAgencyId
      ) {
        // ✅ Skip OTP
        await openTrainingDiv(currentAgencyId, currentUserId)
      } else {
        // ❌ Ask OTP
        await requestOtp()
      }
    } catch {
      alert('An unexpected error occurred.')
    }
  }

  /* =========================================================
     USER LOGIN FLOW
  ========================================================= */

  /**
   * Handle "Next" button click
   * - Validate mobile
   * - Fetch user info
   * - Store in localStorage
   * - Fetch trainings
   */

  const nextClick = async () => {
    setLoaderVisible(true)
    if (!(mobileNumber.length === 10 && /^\d+$/.test(mobileNumber))) {
      setLoaderVisible(false)
      alert(translations.invalid_mobile_short)
      return
    }

    try {
      const response = await litteraApi.getUserInfo(mobileNumber)

      // Store user data in localStorage
      localStorage.setItem(
        "userData",
        JSON.stringify(response.result.userdetails)
      ); 

      const nextAgencyId = response.result.agencydetail.agencyid
      const nextUserId = response.result.userdetails.userid
      setAgencyId(nextAgencyId)
      setUserId(nextUserId)
      setLoaderVisible(false)
      await getTrainings(nextAgencyId, nextUserId)
    } catch {
      setLoaderVisible(false)
      alert('Your number is not registered,Please contact to Administrator.')
    }
  }

   /**
   * Verify OTP
   * - Validate 6-digit OTP
   * - Save agencyId with expiry
   * - Continue to training flow
   */
  const verifyOtp = async () => {
    const enteredOtp = otpValues.join('')
    if (!(enteredOtp.length === 6 && /^\d+$/.test(enteredOtp))) {
      alert('Please enter a valid 6-digit OTP.')
      otpRefs.current[0]?.focus()
      return
    }

    try {
      await litteraApi.verifyOtp(mobileNumber, enteredOtp)
      // store both mobile + agency
      setItemWithExpiry('verified_mobile', mobileNumber)
      setItemWithExpiry('agencyid', agencyId)
      await getTrainings(agencyId, userId)
      await checkAndUpdateFirstLogin(agencyId)
    } catch {
      alert(translations.wrong_otp)
    }
  }

  const checkIsPageExpiry = async () => {
    const exdt = getSearchParam('exdt')
    const loginFor = getSearchParam('loginfor')
    let expiryDate = exdt ?? ''

    if (!expiryDate) {
      if (loginFor === '1') {
        expiryDate = '2027/01/10'
      } else if (loginFor === '3') {
        expiryDate = '2025/11/01'
      }
    }

    if (expiryDate) {
      const parsedExpiryDate = new Date(expiryDate.replace(/-/g, '/'))
      const today = new Date()
      parsedExpiryDate.setHours(0, 0, 0, 0)
      today.setHours(0, 0, 0, 0)
      if (parsedExpiryDate <= today) {
        setIsPageExpired(true)
        alert(translations.page_expired)
        return
      }
    }

    await getReactPath()
  }

  /* =========================================================
     EFFECTS
  ========================================================= */

  /**
   * On component mount:
   * - Check page expiry
   * - Cleanup OTP timer on unmount
   */
  useEffect(() => {
    void checkIsPageExpiry()
    return () => stopOtpTimer()
  }, [])

  /**
   * Add/remove body loading class
   */
  useEffect(() => {
    if (loaderVisible) {
      document.body.classList.add('loading')
    } else {
      document.body.classList.remove('loading')
    }
  }, [loaderVisible])

  useEffect(() => {
    const agencyIdParam = getSearchParam("agencyid")
    const userIdParam = getSearchParam("userid")
    const trainingIdParam = getSearchParam("trainingid")
    const ttpaiParam = getSearchParam("ttpai_id")
    const loginFor = getSearchParam("loginfor")
    const contentId = getSearchParam("ttsam_id")
  
    if (
      agencyIdParam &&
      userIdParam &&
      trainingIdParam &&
      ttpaiParam &&
      loginFor === "4" &&
      contentId
    ) {
      setAgencyId(agencyIdParam)
      setUserId(userIdParam)
  
      void getContentDetail(
        contentId,
        agencyIdParam,
        trainingIdParam,
        ttpaiParam
      )
    }
  }, [])

  const onOtpInputChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(0, 1)
    const next = [...otpValues]
    next[index] = digit
    setOtpValues(next)
    if (digit && index < otpValues.length - 1) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const onOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otpValues[index] === '' && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const onOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').trim().replace(/\D/g, '').slice(0, 6)
    const chars = pasted.split('')
    const next = ['', '', '', '', '', ''].map((_, i) => chars[i] ?? '')
    setOtpValues(next)
    const emptyIndex = next.findIndex((item) => item === '')
    if (emptyIndex >= 0) {
      otpRefs.current[emptyIndex]?.focus()
    }
  }

  const onSelectTraining = async () => {
    if (!selectedTrainingId) {
      alert(translations.select_training)
      return
    }
    await fetchTtpaiDetails(selectedTrainingId, agencyId, userId)
  }

  const handleEditMobile = () => {
    setShowOtpSection(false)
    setShowOtpSentMessage(false)
    setOtpValues(['', '', '', '', '', ''])
  }

  const handleMobileNumberChange = (value: string) => {
    setMobileNumber(value.replace(/\D/g, '').slice(0, 10))
  }

 

  /* =========================================================
     UI RENDER
  ========================================================= */

  return (
    <div className="app-root">
      <LoaderOverlay visible={loaderVisible} />

      <VerificationModal
        visible={showVerificationModal}
        mobileNumber={mobileNumber}
        isPageExpired={isPageExpired}
        showOtpSection={showOtpSection}
        showOtpSentMessage={showOtpSentMessage}
        otpValues={otpValues}
        resendCountdown={resendCountdown}
        otpRefs={otpRefs}
        onMobileNumberChange={handleMobileNumberChange}
        onNextClick={() => void nextClick()}
        onVerifyOtp={() => void verifyOtp()}
        onEditMobile={handleEditMobile}
        onRequestOtp={() => void requestOtp()}
        onOtpInputChange={onOtpInputChange}
        onOtpKeyDown={onOtpKeyDown}
        onOtpPaste={onOtpPaste}
      />

      <TrainingModal
        visible={showTrainingModal}
        trainings={trainingOptions}
        selectedTrainingId={selectedTrainingId}
        onTrainingChange={setSelectedTrainingId}
        onSubmit={() => void onSelectTraining()}
      />
      
      {showDashboard && selectedContent && (
        <Dashboard selectedContent={selectedContent} />
      )}
     </div>
  )
}
