import type { TrainingItem } from '../types/littera'
import { useTranslation } from "../hooks/useTranslation";
import { useNavigate } from "react-router-dom";

export type TrainingModalProps = {
  visible: boolean
  trainings: TrainingItem[]
  selectedTrainingId: string
  onTrainingChange: (value: string) => void
  onSubmit: () => void
}

export function TrainingModal({
  visible,
  trainings,
  selectedTrainingId,
  onTrainingChange,
  
}: TrainingModalProps) {
  if (!visible) {
    return null
  }
//check
  const { translations } = useTranslation();
  const navigate = useNavigate();

  const onSubmit = () => {
    navigate("/dashboard");
  };

  return (
    <div id="dvtraining" className="modal-overlay show">
      <div className="modal-content">
        <div className="verification-container">
          <h2>{translations.select_training_title || "Select Training"}</h2>
          <div className="input-group">
            <select id="ddltraining" value={selectedTrainingId} onChange={(e) => onTrainingChange(e.target.value)}>
            <option value="">
              {translations.select_training_placeholder || "Select Training"}
            </option>
              {trainings.map((item) => {
                const displayName = item.training_title || ''
                return (
                  <option key={item.trainingid} value={item.trainingid}>
                    {item.trainingcode}-{displayName}
                  </option>
                )
              })}
            </select>
          </div>
          <div className="button-group">
            <button type="button" className="btn btn-primary" onClick={onSubmit}>
              {translations.next || "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
