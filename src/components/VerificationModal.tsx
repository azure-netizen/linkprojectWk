import type { MutableRefObject } from 'react'
import { useTranslation } from "../hooks/useTranslation";

export type VerificationModalProps = {
  visible: boolean
  mobileNumber: string
  isPageExpired: boolean
  showOtpSection: boolean
  showOtpSentMessage: boolean
  otpValues: string[]
  resendCountdown: number
  otpRefs: MutableRefObject<Array<HTMLInputElement | null>>
  onMobileNumberChange: (value: string) => void
  onNextClick: () => void
  onVerifyOtp: () => void
  onEditMobile: () => void
  onRequestOtp: () => void
  onOtpInputChange: (index: number, value: string) => void
  onOtpKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void
  onOtpPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void
}

export function VerificationModal({
  visible,
  mobileNumber,
  isPageExpired,
  showOtpSection,
  showOtpSentMessage,
  otpValues,
  resendCountdown,
  otpRefs,
  onMobileNumberChange,
  onNextClick,
  onVerifyOtp,
  onEditMobile,
  onRequestOtp,
  onOtpInputChange,
  onOtpKeyDown,
  onOtpPaste,
}: VerificationModalProps) {
  if (!visible) {
    return null
  }

  const { translations } = useTranslation();
  return (
    <div className="modal-overlay show">
      <div className="modal-content">
        <div className="verification-container">
          <h2>{translations.verify_mobile}</h2>
          <div id="mobile-input-section" style={{ display: showOtpSection ? 'none' : 'block' }}>
            <div className="input-group">
            <label htmlFor="userid">
              {translations.enter_mobile}:
            </label>
              <input
                type="tel"
                id="userid"
                name="userid"
                maxLength={10}
                placeholder="ex-987654XXXX"
                pattern="[0-9]{10}"
                value={mobileNumber}
                disabled={showOtpSection || isPageExpired}
                onChange={(e) => onMobileNumberChange(e.target.value)}
                required
              />
            </div>
            <div className="button-group">
              <button
                type="button"
                className="btn btn-primary"
                id="btnnext"
                onClick={onNextClick}
                style={{ display: isPageExpired ? 'none' : 'inline-block' }}
              >
                {translations.next}
              </button>
            </div>
            {showOtpSentMessage && (
              <p id="otp-sent-message" className="otp-sent-message otp-visible">
                {translations.otp_sent}
              </p>
            )}
          </div>

          {showOtpSection && (
            <div id="otp-section">
              <div className="input-group">
                <label>{translations.enter_otp}:</label>
                <div className="otp-inputs">
                  {otpValues.map((value, index) => (
                    <input
                      key={`otp-${index + 1}`}
                      type="text"
                      id={`otp-${index + 1}`}
                      maxLength={1}
                      pattern="[0-9]"
                      inputMode="numeric"
                      value={value}
                      ref={(el) => {
                        otpRefs.current[index] = el
                      }}
                      onChange={(e) => onOtpInputChange(index, e.target.value)}
                      onKeyDown={(e) => onOtpKeyDown(index, e)}
                      onPaste={index === 0 ? onOtpPaste : undefined}
                    />
                  ))}
                </div>
                <p className="otp-note">
                  {translations.didnt_receive}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={onRequestOtp}
                    style={{ display: resendCountdown === 0 ? 'inline' : 'none' }}
                  >
                    {translations.resend_otp}
                  </button>
                  {resendCountdown > 0 && <span id="timer"> ({translations.wait} {resendCountdown}s)</span>}
                </p>
              </div>
              <div className="button-group">
                <button type="button" className="btn btn-primary" onClick={onVerifyOtp}>
                  {translations.verify_otp}
                </button>
                <button type="button" className="btn btn-secondary" onClick={onEditMobile}>
                  {translations.edit_mobile}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
