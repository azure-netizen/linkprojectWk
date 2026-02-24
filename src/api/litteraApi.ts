import type {
  AuditTrailPayload,
  ContentDetailResponse,
  GenerateActivityTokenParams,
  LearningExistResponse,
  LearningTimePayload,
  ReactConfigResponse,
  SessionStatusPayload,
  TrainingItem,
  TtpaiResponseItem,
  UserInfoResponse,
} from '../types/littera'

const API_KEY = import.meta.env.VITE_API_KEY || ''
export const API_BASE = import.meta.env.VITE_API_URL || `https://${window.location.hostname}/LitteraCore/api`

const defaultHeaders = {
  APIKey: API_KEY,
  'Content-Type': 'application/json',
}

async function extractError(response: Response) {
  try {
    const data = await response.json()
    return data?.message ?? `HTTP ${response.status}`
  } catch {
    return `HTTP ${response.status}`
  }
}

async function parseResponse<T>(response: Response) {
  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return (await response.json()) as T
  }

  const text = await response.text()
  return text as T
}

async function request<T>(path: string, init: RequestInit) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...defaultHeaders,
      ...(init.headers ?? {}),
    },
  })

  if (!response.ok) {
    const message = await extractError(response)
    throw new Error(message)
  }

  return parseResponse<T>(response)
}

const get = <T>(path: string) => request<T>(path, { method: 'GET' })

const post = <TBody, TResult>(path: string, body: TBody) =>
  request<TResult>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  })

const getReactConfig = () => get<ReactConfigResponse>('/GET_REACT_APP_CONFIGURATION_wk')

const getUserInfo = (mobileNumber: string) =>
  get<UserInfoResponse>(`/UserInfo_wk?username=91-${mobileNumber}`)

const generateOtp = (mobileNumber: string) =>
  get<unknown>(`/GenerateOTP_wk?username=91-${mobileNumber}`)

const verifyOtp = (mobileNumber: string, otp: string) =>
  get<unknown>(`/VerifyOTP_wk?username=91-${mobileNumber}&otp=${otp}`)

const getTrainings = (participantId: string) =>
  get<TrainingItem[]>(`/Participants_training_wk?participantid=${participantId}`)

const getTtpaiDetails = (trainingId: string, participantId: string) =>
  get<TtpaiResponseItem[]>(
    `/TRG_PARTICIPANT_DETAILS_wk?trainingid=${trainingId}&participantid=${participantId}`,
  )

const getContentDetails = (contentId: string, participantId: string) =>
  get<ContentDetailResponse>(`/GET_CONTENT_DETAILS_wk?ttsam_id=${contentId}&participantid=${participantId}`)

const checkContentLearning = (contentId: string, participantId: string) =>
  get<LearningExistResponse>(
    `/check_content_learning_exist_wk?ttsam_id=${contentId}&participantid=${participantId}`,
  )

const generateActivityToken = (params: GenerateActivityTokenParams) => {
  const query = new URLSearchParams({
    trainingid: params.trainingId,
    ttsm_id: params.contentId,
    apipath: params.apiPath,
    userid: params.userId,
    ttpai_id: params.ttpaiId,
  })
  return get<string>(`/GenerateActivityToken_wk?${query.toString()}`)
}

const saveLearningTime = (payload: LearningTimePayload) => post('/Learning_Time_wk', payload)

const saveActivityCompletion = (
  participantId: string,
  trainingId: string,
  sessionId: string,
  payload: SessionStatusPayload,
) =>
  post(`/Update_Session_Status_wk?Participantid=${participantId}&trainingid=${trainingId}&Sessionid=${sessionId}&timeonsession=0&status=0`, payload)

const checkFirstLogin = (participantId: string) =>
  get<boolean>(`/Check_First_Login_wk?participantid=${participantId}`)

const saveUserLog = (userId: string) => post(`/SAVE_USER_LOG_wk?userid=${userId}`, {})

const saveAuditTrail = (payload: AuditTrailPayload) => post('/Save_Audit_Trail_wk', payload)

export const litteraApi = {
  getReactConfig,
  getUserInfo,
  generateOtp,
  verifyOtp,
  getTrainings,
  getTtpaiDetails,
  getContentDetails,
  checkContentLearning,
  generateActivityToken,
  saveLearningTime,
  saveActivityCompletion,
  checkFirstLogin,
  saveUserLog,
  saveAuditTrail,
}
