export interface BodyPart {
  id: string
  label: string
  side: 'front' | 'back'
  style: React.CSSProperties
}

export const BODY_PARTS: BodyPart[] = [
  // FRONT (Adjusted tighter fit)
  { id: 'head', label: 'Head / الرأس', side: 'front', style: { top: '6.5%', left: '24.5%', width: '7%', height: '7%' } },
  { id: 'chest', label: 'Chest / الصدر', side: 'front', style: { top: '17%', left: '20%', width: '15%', height: '10%' } },
  { id: 'abdomen', label: 'Abdomen / البطن', side: 'front', style: { top: '28%', left: '20%', width: '15%', height: '10%' } },
  { id: 'right_arm', label: 'Right Arm / الذراع الأيمن', side: 'front', style: { top: '18%', left: '12%', width: '5%', height: '26%' } },
  { id: 'left_arm', label: 'Left Arm / الذراع الأيسر', side: 'front', style: { top: '18%', left: '38%', width: '5%', height: '26%' } },
  { id: 'right_hand', label: 'Right Hand / اليد اليمنى', side: 'front', style: { top: '45%', left: '10%', width: '5%', height: '7%' } },
  { id: 'left_hand', label: 'Left Hand / اليد اليسرى', side: 'front', style: { top: '45%', left: '41%', width: '5%', height: '7%' } },
  { id: 'right_thigh', label: 'Right Thigh / الفخذ الأيمن', side: 'front', style: { top: '43%', left: '21%', width: '7%', height: '18%' } },
  { id: 'left_thigh', label: 'Left Thigh / الفخذ الأيسر', side: 'front', style: { top: '43%', left: '29%', width: '7%', height: '18%' } },
  { id: 'right_shin', label: 'Right Leg (Shin) / الساق اليمنى', side: 'front', style: { top: '63%', left: '21%', width: '7%', height: '20%' } },
  { id: 'left_shin', label: 'Left Leg (Shin) / الساق اليسرى', side: 'front', style: { top: '63%', left: '29%', width: '7%', height: '20%' } },
  { id: 'right_foot', label: 'Right Foot / القدم اليمنى', side: 'front', style: { top: '88%', left: '21%', width: '6%', height: '5%' } },
  { id: 'left_foot', label: 'Left Foot / القدم اليسرى', side: 'front', style: { top: '88%', left: '30%', width: '6%', height: '5%' } },

  // BACK (Updated to match tight fit and added missing arms/hands)
  { id: 'back_head', label: 'Back of Head / مؤخرة الرأس', side: 'back', style: { top: '10%', left: '68%', width: '7%', height: '7%' } },
  { id: 'upper_back', label: 'Upper Back / أعلى الظهر', side: 'back', style: { top: '20%', left: '64.5%', width: '15%', height: '10%' } },
  { id: 'lower_back', label: 'Lower Back / أسفل الظهر', side: 'back', style: { top: '28%', left: '64%', width: '15%', height: '10%' } },
  { id: 'left_arm_back', label: 'Left Arm (Back) / الذراع الأيسر (خلف)', side: 'back', style: { top: '18%', left: '58%', width: '5%', height: '26%' } },
  { id: 'right_arm_back', label: 'Right Arm (Back) / الذراع الأيمن (خلف)', side: 'back', style: { top: '18%', left: '88%', width: '5%', height: '26%' } },
  { id: 'left_hand_back', label: 'Left Hand (Back) / اليد اليسرى (خلف)', side: 'back', style: { top: '45%', left: '59%', width: '5%', height: '7%' } },
  { id: 'right_hand_back', label: 'Right Hand (Back) / اليد اليمنى (خلف)', side: 'back', style: { top: '45%', left: '91%', width: '5%', height: '7%' } },
  { id: 'left_thigh_back', label: 'Left Thigh (Back) / الفخذ الأيسر (خلف)', side: 'back', style: { top: '43%', left: '70%', width: '7%', height: '18%' } },
  { id: 'right_thigh_back', label: 'Right Thigh (Back) / الفخذ الأيمن (خلف)', side: 'back', style: { top: '43%', left: '78%', width: '7%', height: '18%' } },
  { id: 'left_shin_back', label: 'Left Leg (Shin/Back) / الساق اليسرى (خلف)', side: 'back', style: { top: '63%', left: '70%', width: '7%', height: '20%' } },
  { id: 'right_shin_back', label: 'Right Leg (Shin/Back) / الساق اليمنى (خلف)', side: 'back', style: { top: '63%', left: '78%', width: '7%', height: '20%' } },
  { id: 'left_foot_back', label: 'Left Foot (Back) / القدم اليسرى (خلف)', side: 'back', style: { top: '88%', left: '69%', width: '6%', height: '5%' } },
  { id: 'right_foot_back', label: 'Right Foot (Back) / القدم اليمنى (خلف)', side: 'back', style: { top: '88%', left: '79%', width: '6%', height: '5%' } }
]
