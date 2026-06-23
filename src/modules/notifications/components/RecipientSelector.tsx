import { FormControl, FormLabel, RadioGroup, FormControlLabel, Radio } from '@mui/material'

import UserPicker from '@/components/ssmsComponents/UserPicker'

type TargetType = 'user' | 'role' | 'all'

interface RecipientSelectorProps {
  targetType: TargetType
  onTargetTypeChange: (value: TargetType) => void
  locale: string
  selectedUserName: string
  selectedUserId: string
  onUserChange: (name: string, id: string) => void
  selectedRole: string
  onRoleChange: (role: string) => void
  touched: boolean
  isAr: boolean
  labels: {
    recipientType?: string
    user?: string
    role?: string
    allUsers?: string
    selectRecipient?: string
    selectRole?: string
    pleaseSelectRecipient?: string
  }
}

const TARGET_ROLES = ['Admin', 'CEO', 'SafetyManager', 'SafetyOfficer', 'Viewer']

const RecipientSelector = ({
  targetType,
  onTargetTypeChange,
  locale,
  selectedUserName,
  selectedUserId,
  onUserChange,
  selectedRole,
  onRoleChange,
  touched,
  isAr,
  labels
}: RecipientSelectorProps) => (
  <>
    <FormControl>
      <FormLabel>{labels.recipientType ?? (isAr ? 'نوع المستلم' : 'Recipient Type')}</FormLabel>
      <RadioGroup row value={targetType} onChange={(_, v) => onTargetTypeChange(v as TargetType)}>
        <FormControlLabel value='user' control={<Radio />} label={labels.user ?? (isAr ? 'مستخدم' : 'User')} />
        <FormControlLabel value='role' control={<Radio />} label={labels.role ?? (isAr ? 'دور' : 'Role')} />
        <FormControlLabel value='all' control={<Radio />} label={labels.allUsers ?? (isAr ? 'الكل' : 'All Users')} />
      </RadioGroup>
    </FormControl>

    {targetType === 'user' && (
      <UserPicker
        value={selectedUserName}
        onChange={(_name, _jobTitle, id) => onUserChange(_name, id ?? '')}
        locale={locale}
        label={labels.selectRecipient ?? (isAr ? 'اختر مستلم' : 'Select Recipient')}
        error={touched && !selectedUserId}
        helperText={touched && !selectedUserId ? (labels.pleaseSelectRecipient ?? (isAr ? 'يرجى اختيار مستلم' : 'Please select a recipient')) : undefined}
      />
    )}

    {targetType === 'role' && (
      <FormControl>
        <FormLabel>{labels.selectRole ?? (isAr ? 'اختر الدور' : 'Select Role')}</FormLabel>
        <RadioGroup row value={selectedRole} onChange={(_, v) => onRoleChange(v)}>
          {TARGET_ROLES.map(role => (
            <FormControlLabel key={role} value={role} control={<Radio />} label={role} />
          ))}
        </RadioGroup>
      </FormControl>
    )}
  </>
)

export default RecipientSelector
