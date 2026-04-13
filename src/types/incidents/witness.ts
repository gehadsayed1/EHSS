export type Witness = {
  id?: string
  incidentId: string
  name: string
  jobTitle?: string
  contactNumber?: string
  email?: string
  statement?: string
  witnessDate?: string
  isEmployee?: boolean
  employeeId?: string
}

export type WitnessPayload = Pick<
  Witness,
  'name' | 'jobTitle' | 'statement' | 'isEmployee' | 'employeeId' | 'witnessDate'
>
