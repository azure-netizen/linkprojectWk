export type TrainingItem = {
  trainingid: string
  trainingcode: string
  training_title: string
}

export type ContentDetail = {
  ttsam_id: string
  sessionAttachmentType: string
  globalWysiwagText: string
  globalFilePath?: string   // 👈 ADD THIS
}

export type UserInfoResponse = {
    result: {
        authToken: string;
        agencydetail: {
            agencyid: string;
            agencyname?: string;
        };
        userdetails: {
            userid: string;
            username?: string;
            mobileno?: string;
            emailid?: string;
            usertype?: Array<string>;
        };
    };
}


export type ContentDetailResponse = {
  sessionid: string
  items: ContentDetail[]
}

export type LearningExistResponse = {
  learning_exist: boolean
}

export type TtpaiResponseItem = {
  ttpai_id: string
}

export type ReactConfigResponse = {
  REACT_APP_LOGOUT_PATH: string
}

export type AuditTrailPayload = {
  tyat_userid: string
  tyat_page_name: string
  tyat_event_name: string
  tyat_recordid: string
}

export type LearningTimePayload = {
  tplt_Id: string
  tplt_ttsam_id: string
  tplt_ttpai_id: string
  tplt_learning_time: number
  tplt_createdon: string
  tplt_createdby: string
}

export type SessionStatusPayload = {
  session_Content_Status: Array<{
    sessionid: string
    ttsam_id: string
    is_completed: number
  }>
}

export type GenerateActivityTokenParams = {
  trainingId: string
  contentId: string
  apiPath: string
  userId: string
  ttpaiId: string
}
