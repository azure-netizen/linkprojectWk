import axios from 'axios';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import loadConfig from '../../../ReactLitteraMaster/config';
import React, { useEffect, useRef, useState } from 'react';
import { Player, ControlBar, PlayToggle, ReplayControl, ForwardControl, CurrentTimeDisplay, DurationDisplay, VolumeControl, PlaybackRateMenuButton, VolumeMenuButton } from 'video-react';
import 'video-react/dist/video-react.css';
import { saveLearningTime } from '../../componentHome/utils/CommonApi';
import { useConfig } from '../../../ReactLitteraMaster/ConfigContext';
import useTrackEvent from '../../../ReactLitteraMaster/PageViewTracker';
import Feedback from '../Feedback/Feedback';
import { useFeedback } from '../../../ReactLitteraMaster/Context/FeedbackContext';
import { useUser } from '../../../ReactLitteraMaster/UserContext';
import ForceLoginModal from '../LearningWithoutLogin/ForceLoginModal';
import useLogErrorToService from '../../../ReactLitteraMaster/LogErrorToService';
import PopUpModal from '../../componentHome/utils/PopUpModal';
import { message, Modal } from 'antd';
import VideoLearningConsent from '../LearningWithoutLogin/VideoLearningConsent';
import PdfViewer from './PdfViewer';

const ViewLitteraRoomPdf = () => {
  const { ttsamid, agencyid } = useParams();
  const { setUser } = useUser();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { selectedSessionContent, setSelectedSessionContent, setSingleSessionData } = useFeedback();
  const navigate = useNavigate();
  const location = useLocation();
  const Config = useConfig()
  const [Content, setContent] = useState('')
  const [Loading, setLoading] = useState(false)
  const [config, setConfig] = useState('');
  const trackEvent = useTrackEvent();
  const LogErrorToService = useLogErrorToService();
  const page = "Video Learning";

  const videoRefs = useRef({});
  const playerRef = useRef(null);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isMuted, setIsMuted] = useState(true);
  const [activeTime, setActiveTime] = useState(0); // Track active time in seconds
  const intervalRef = useRef(null); // To store the interval ID
  const isPaused = useRef(false); // Ref to track if the video is paused
  const { isVisible, setisVisible } = useFeedback();
  const [showModal, setShowModal] = useState(false);
  const [error, seterror] = useState(false);
  const [contentDetails, setContentDetails] = useState(null);
  const [traningid, setTraningid] = useState('')
  const [trgdata, settrgdata] = useState(null);
  const [consent, setconsent] = useState(null);
  const [show, setShow] = useState(false);
  const [data, setData] = useState()
  const { consentRemindTime, setconsentRemindTime } = useFeedback();
  const [sessionStatus, setSessionStatus] = useState([]);
  const [loadingStatus, setLoadingStatus] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const leaningtimevideo = JSON.parse(localStorage.getItem("learningvideo"));
      const activitytiming = localStorage.getItem('activeSeconds');
      const activitytimingContentId = localStorage.getItem('activeSecondsContentId');

      const seconds = leaningtimevideo?.activeTime;

      if (leaningtimevideo) {
        const fetchedConfig = await fetchConfig();
        const contentdetails = await getcontentdetails();
        // await saveLearningTime(fetchedConfig || config, ttsamid, contentdetails?.ttpai_id, seconds, '5', agencyid);
        if (ttsamid != leaningtimevideo.videoId) {
          localStorage.removeItem("learningvideo")
        }
      }

      if (activitytiming) {
        const fetchedConfig = await fetchConfig();
        const contentdetails = await getcontentdetails();
        // await saveLearningTime(fetchedConfig || config, activitytimingContentId, contentdetails?.ttpai_id, parseInt(activitytiming), '5', agencyid);
        if (ttsamid != activitytimingContentId) {
          localStorage.removeItem("activeSeconds")
          localStorage.removeItem("activeSecondsContentId")
        }
      }

    };

    fetchData();
  }, [])

  const getcontentdetails = async () => {
    const configData = await loadConfig();
    if (!ttsamid || !agencyid) {
      seterror(true);
      message.warning("Please select TTS ID and Agency ID");  // <-- ANT DESIGN MESSAGE
      // OR show this message using toast/snackbar/alert:
      // toast.error("Please select TTS ID and Agency ID");
      return;  // <-- STOP FUNCTION
    }

    {
      const headers = {
        Accept: 'application/json, text/plain',
        APIKey: configData?.REACT_APP_API_KEY,
        'Content-Type': 'application/json',
      };

      try {
        const { data } = await axios.get(
          `${configData?.REACT_APP_API_URL}/GET_CONTENT_DETAILS`,
          {
            headers,
            params: {
              ttsam_id: ttsamid,
              participantid: agencyid,
            }
          }
        );
        setData(data)
        setContentDetails(data.items);  // <-- STORE API RESPONSE IN STATE
        setTraningid(data.trainingid)
        setContent(data)
        setSelectedSessionContent(data)
        setSingleSessionData(data?.session)
        return data;

      } catch (error) {
        seterror(true);
      }
    }
  };
  console.log("data", data)

  const checkvideoexpiery = async (trainingid) => {
    const configData = await loadConfig(); // Assuming loadConfig fetches your config object

    if (ttsamid && agencyid) {
      const headers = {
        Accept: 'application/json, text/plain',
        APIKey: configData?.REACT_APP_API_KEY,
        'Content-Type': 'application/json',
      };

      try {

        const { data } = await axios.get(`${configData?.REACT_APP_API_URL}/CHECK_VIDEO_LINK_EXPIRY?trainingid=${trainingid}`, {
          headers: headers,
        });

        return data

      } catch (error) {
      }
    } else {
    }
  };

  const fetchConfig = async () => {
    try {
      const configData = await loadConfig(); // Assuming loadConfig fetches your config object
      setConfig(configData);
      return configData;
    } catch (error) {
      console.error("Error loading config:", error);
    }
  }

  useEffect(() => {

    const checkSessionCompletion = async () => {
      const config = await fetchConfig()
      console.log(config)

      const headers = {
        Accept: 'application/json, text/plain',
        APIKey: config?.REACT_APP_API_KEY,
        'Content-Type': 'application/json',
      };

      try {
        setLoadingStatus(true);
        const userid = agencyid; // Replace dynamically if needed
        const trainingid = data.trainingid;
        const sessionid = data.sessionid;

        const response = await axios.get(
          `${config?.REACT_APP_API_URL}/CHECK_SESSION_COMPLETION_STATUS`,
          {
            params: { userid, trainingid, sessionid }, headers: headers,
          }
        );

        // The response should be an array
        if (Array.isArray(response.data) && response.data.length > 0) {
          setSessionStatus(response.data);
        }
      } catch (error) {
        console.error("Error fetching session status:", error);
      } finally {
        setLoadingStatus(false);
      }
    };

    checkSessionCompletion();
  }, [isVisible, traningid]);


  // 2. Determine whether to show/enable button
  const check1stlogin = async () => {
    const configData = await fetchConfig();


    const urll = location.pathname;
    const pathParts = urll?.split('/');
    const agencyid = pathParts[3];

    const headers = {
      Accept: 'application/json, text/plain',
      APIKey: configData?.REACT_APP_API_KEY, // ✅ Fixed this line
      'Content-Type': 'application/json',
    };

    try {
      const { data } = await axios.get(
        `${configData?.REACT_APP_API_URL}/Check_First_Login?participantid=${agencyid}`,
        { headers }
      );
      return data;
    } catch (error) {
      console.error('Login check failed:', error.response?.status, error.response?.data);
      throw error;
    }
  };
  const getTrgParticipantDetails = async () => {
    const config = await fetchConfig()
    const contentdetails = await getcontentdetails()

    const headers = {
      Accept: "application/json, text/plain",
      APIKey: config?.REACT_APP_API_KEY,
      "Content-Type": "application/json",
    };

    try {
      const { data } = await axios.get(
        `${config?.REACT_APP_API_URL}/TRG_PARTICIPANT_DETAILS`,
        {
          headers: headers,
          params: {
            // trainingid: Content?.trainingid,
            trainingid: contentdetails?.trainingid,
            participantid: agencyid,
            branchid: contentdetails?.branchid,
            // branchid: Content?.branchid ,
          },
        }
      );
      settrgdata(data && data[0]);
      return data;
    } catch (error) {
      LogErrorToService(error, page, "getTrgParticipantDetails", "");
    }
  };
  console.log("contentDetails", contentDetails)
  useEffect(() => {
    const fetchdata = async () => {

      const contentdetails = await getcontentdetails()

    }
    fetchdata()
  }, [])

  useEffect(() => {
    if (Content) {
      trackEvent('Vidoe_Learning', `On_load_Vidoe_Learning`, ttsamid, Content?.userid);
    }
  }, [Content])

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainderSeconds = Math.floor(seconds % 60);
    const formattedTime = `${minutes}:${remainderSeconds < 10 ? '0' : ''}${remainderSeconds}`;
    return formattedTime;
  };

  const timeToSeconds = (timeStr) => {
    if (typeof timeStr !== 'string') return 0; // or throw an error, depending on your use case

    const parts = timeStr.split(":").map(Number);
    return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
  };

  const lastAlertTime = useRef(null);
  const hasAlerted = useRef(false); // To prevent multiple alerts

  const INACTIVITY_LIMIT = 2 * 60 * 1000; // 2 minutes
  const inactivityTimer = useRef(null);
  const intervalRef1 = useRef(null);

  const [isActive, setIsActive] = useState(true);

  // Reset inactivity timer
  const resetInactivityTimer = () => {
  if (isModalVisible) return; // ❌ Do nothing if modal is open

  setIsActive(true);

  if (inactivityTimer.current) {
    clearTimeout(inactivityTimer.current);
  }

  inactivityTimer.current = setTimeout(() => {
    console.log("❌ Inactive for 2 minutes. Learning paused.");
    setIsActive(false);
    setIsModalVisible(true); // open modal
    clearInterval(intervalRef1.current);
  }, INACTIVITY_LIMIT);
};

  useEffect(() => {
    const events = ["mousemove", "keydown", "scroll", "touchstart"];

    events.forEach(event =>
      window.addEventListener(event, resetInactivityTimer)
    );

    resetInactivityTimer();

    return () => {
      events.forEach(event =>
        window.removeEventListener(event, resetInactivityTimer)
      );
      clearTimeout(inactivityTimer.current);
    };
  }, []);

  // Learning time interval
  useEffect(() => {
    if (!Config || !data) return;

    if (isActive) {
      intervalRef1.current = setInterval(async () => {
        try {
          await saveLearningTime(
            Config,
            ttsamid,
            data?.ttpai_id,
            60,
            "5",
            agencyid
          );
          console.log("✔ Learning time saved: 60s");
          console.log("isActive",)
        } catch (err) {
          console.log("Error:", err);
        }
      }, 60000);
    }

    return () => clearInterval(intervalRef1.current);
  }, [Config, data, isActive]);

  // Modal actions
  const handleContinueLearning = () => {
    setIsModalVisible(false);
    setIsActive(true);
    resetInactivityTimer();
  };






  const getFormattedDateTime = async () => {
    const currentDate = new Date();
    const day = String(currentDate.getDate()).padStart(2, "0");
    const month = String(currentDate.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = currentDate.getFullYear();
    const hours = String(currentDate.getHours()).padStart(2, "0");
    const minutes = String(currentDate.getMinutes()).padStart(2, "0");
    const seconds = String(currentDate.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  const sendApproval = async (e) => {
    const config = await fetchConfig()
    // const trggg = await getTrgParticipantDetails()
    const headers = {
      Accept: "application/json, text/plain",
      APIKey: config?.REACT_APP_API_KEY,
      "Content-Type": "application/json",
    };

    const postData = {
      docno: trgdata?.ttpai_id,
      tttds_info_desc: "",
      doc_id: trgdata?.ttpai_id,
      createdon: await getFormattedDateTime(),
      createdby: agencyid,
      branchid: Content?.branchid,
      docremark: "Consent given",
      docdate: await getFormattedDateTime(),
      actiondate: await getFormattedDateTime(),
      createdBy_empid: agencyid,
      fwd_empid: agencyid,
      tat_type_id: 122,
      doc_status: 4, // this will change in future
      attached_doc: null,
      attached_doc_name: null,
      doctype: 0,
      draftletter: "",
      tttds_is_final: 0,
      tttds_letter_type: 0,
      docremarkenc: null,
      draftletterenc: null,
    };

    try {
      const { data } = await axios.post(
        `${config?.REACT_APP_API_URL}/Document_Status`,
        postData,
        { headers: headers }
      );
      const ttpp = await getTrgParticipantDetails();
      message.success("Request Send Successfully.");
      setShow(false);
      trackEvent(
        page,
        "sendConsent",
        `${ttpp[0]?.ttpai_id}`,
        Content?.userid
      );
    } catch (error) {
      LogErrorToService(error, page, "sendConsent", "");
      console.error("Error posting session Comments:", error);
    } finally {
      setShow(false);
    }
  };

  const handleTimeCheck = () => {
    const approval = trgdata?.is_approve;
    const userId = agencyid;

    // Log the userId and consentRemindTime to check if they are valid

    // Ensure all necessary values are valid
    if (!userId || consentRemindTime === undefined) {
      return;
    }

    const currentTime = new Date().getTime();

    // If approval is 0 and user is valid
    if (approval === 0 && userId) {
      const storedUserData = JSON.parse(localStorage.getItem("userData")) || {};

      if (storedUserData.userId === userId) {
        const timeDiff = currentTime - storedUserData.lastUpdated; // Difference in milliseconds

        // Convert consentRemindTime to milliseconds based on the provided interval
        let reminderTimeInMs = 0;

        // if (consentRemindTime === 10) {
        //   reminderTimeInMs = 10000; // 10 seconds
        // } else if (consentRemindTime === 30) {
        //   reminderTimeInMs = 30000; // 30 seconds
        // } else if (consentRemindTime === 1) {
        //   reminderTimeInMs = 60000; // 1 minute (60 seconds)
        // }

        if (consentRemindTime === 10) {
          reminderTimeInMs = 10 * 60 * 1000; // 10 min
        } else if (consentRemindTime === 30) {
          reminderTimeInMs = 30 * 60 * 1000; // 30 min
        } else if (consentRemindTime === 1) {
          reminderTimeInMs = 60 * 60 * 1000; // 1 hour
        }
        else if (consentRemindTime === false) {
          // If consentRemindTime is false, clear localStorage once and return
          if (!storedUserData.cleared) {
            localStorage.removeItem("userData");
            // Set a flag in the stored data to avoid clearing again
            storedUserData.cleared = true;
            localStorage.setItem("userData", JSON.stringify(storedUserData));
          }
          return;
        } else if (consentRemindTime === null) {
          // If consentRemindTime is null, store data in localStorage and show the modal

          // Store the data in localStorage
          localStorage.setItem(
            "userData",
            JSON.stringify({ userId, lastUpdated: currentTime })
          );

          // Show the modal
          setShow(true);
          return;
        }

        // Check if the time difference is greater than or equal to the reminder time
        if (timeDiff >= reminderTimeInMs) {
          setShow(true);

          // Update the localStorage with the new time
          localStorage.setItem(
            "userData",
            JSON.stringify({ userId, lastUpdated: currentTime })
          );
        }
      } else {
        // If userId doesn't match, store the new user data
        localStorage.setItem(
          "userData",
          JSON.stringify({ userId, lastUpdated: currentTime })
        );
      }
    }
  };

  useEffect(() => {
    const approval = trgdata?.is_approve;
    const storedUserData = JSON.parse(localStorage.getItem("userData")) || {};
    const userId = agencyid;

    // Ensure user data and consentRemindTime are valid before setting the interval

    // Show the modal if approval is 0 and consentRemindTime is either null or any valid time value (except false)
    if (consent === true && approval === 0 && consentRemindTime !== false) {
      const userId = agencyid; // Example user ID

      // Set an interval to check based on consentRemindTime
      const intervalId = setInterval(() => {
        handleTimeCheck(userId);
      }, 1000); // Check every second (1000ms)

      // Clean up the interval when the component unmounts or when it's no longer needed
      return () => clearInterval(intervalId);
    } else {
      if (storedUserData.userId === userId && !storedUserData.cleared) {
        localStorage.removeItem("userData");
      }
    }
  }, [agencyid, consent, trgdata, consentRemindTime]); // Add necessary dependencies

  console.log("sessionStatus", sessionStatus)
  console.log("ttsamid", ttsamid)
  // पहले matched status निकालें
  const matched = sessionStatus[0]?.contentstatus?.find(
    (item) => item?.ttsam_id == ttsamid
  );
  console.log("matched", matched)
  const isCompleted = matched ? matched.is_completed == 1 : false;

  console.log("setSelectedSessionContent", isCompleted)
  return (
    <div className="flex justify-center items-start h-screen bg-gray-50">
      {/* Modal */}
      {error && (
        <Modal
          title="Access Denied"
          visible={error}
          footer={null}
          closable={false}
          style={{ textAlign: 'center', borderRadius: '8px' }}
          bodyStyle={{ fontSize: '16px', padding: '30px', color: '#333' }}
        >
          <div style={{ fontSize: '14px', color: '#777' }}>
            You are not eligible to access this training.
          </div>
        </Modal>
      )}

      {/* PDF Container */}
      <div
        className={`w-[90%] h-[95vh] mt-4 bg-white rounded shadow-lg overflow-hidden`}
        style={{ mixHeight: '95vh' }}
      >
        {/* Header Buttons */}
        <div className="flex justify-end gap-4 p-2 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
          <button
            className={`px-4 py-2 rounded font-semibold transition-all
      ${(isCompleted || loadingStatus)
                ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            onClick={() => setisVisible(true)}
            disabled={isCompleted || loadingStatus}
          >
            Complete & Feedback
          </button>
        </div>


        {/* PDF Viewer */}
        <div className="h-full w-full p-2">
          {contentDetails && contentDetails.length > 0 ? (
            <PdfViewer pdf={contentDetails} />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <h1 className="text-gray-500 text-lg font-medium">Loading...</h1>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Component */}
      {isVisible ? <Feedback tid={traningid} agencyid={agencyid} checkpage={ttsamid} /> : null}

      <Modal
        title="It looks like you’re inactive"
        visible={isModalVisible}
        onOk={handleContinueLearning}
        okText="Yes, Continue"
        closable={false}
        maskClosable={false}
        footer={null}
      >
        <p>Do you want to continue learning?</p>
        <div style={{ textAlign: "right" }}>
          <button
            onClick={handleContinueLearning}
            style={{
              padding: "6px 16px",
              background: "#1890ff",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            Yes, Continue
          </button>
        </div>
      </Modal>
    </div>

  )
}
export default ViewLitteraRoomPdf