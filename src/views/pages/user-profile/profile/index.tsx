// MUI Imports

import Grid from '@mui/material/Grid'

// Type Imports
import type { ProfileTabType } from '@/types/pages/profileTypes'

// Component Imports
import AboutOverview from './AboutOverview'
import ActivityTimeline from './ActivityTimeline'
import ConnectionsTeams from './ConnectionsTeams'
import ProjectsTable from './ProjectsTables'
import TasksTable from './TasksTable'
import type { TasksType } from '@/types/smss/userProfileTypes'
import CorrectiveActionsListView from '@/views/incidents/actions/CorrectiveActionsListView'
import Corrector from '@/views/smss/module2/inspections/inspection-corrective-actions/Corrector'

const ProfileTab = ({ data, locale }: { data?: ProfileTabType; locale?: string }) => {
  const tasksDummy: TasksType[] = [
    {
      id: 1,
      title: 'Fire Safety Audit',
      subtitle: 'Quarterly inspection for fire extinguishers and alarms',
      leader: 'Ahmed Hassan',
      avatar: '/images/avatars/1.png',
      avatarGroup: ['/images/avatars/2.png', '/images/avatars/3.png', '/images/avatars/4.png'],
      status: 1, // In Progress
      actions: 'view'
    },
    {
      id: 2,
      title: 'Emergency Evacuation Drill',
      subtitle: 'Simulated evacuation for all departments',
      leader: 'Sara Ali',
      avatar: '/images/avatars/2.png',
      avatarGroup: ['/images/avatars/7.png', '/images/avatars/8.png'],
      status: 2, // Completed
      actions: 'view'
    },
    {
      id: 3,
      title: 'PPE Compliance Check',
      subtitle: 'Ensure all workers wear required safety gear',
      leader: 'Mohamed Tarek',
      avatar: '/images/avatars/3.png',
      avatarGroup: ['/images/avatars/8.png', '/images/avatars/6.png', '/images/avatars/5.png'],
      status: 1, // In Progress
      actions: 'edit'
    },
    {
      id: 4,
      title: 'Hazard Identification',
      subtitle: 'Identify potential risks in production line',
      leader: 'Nour ElDin',
      avatar: '/images/avatars/3.png',
      avatarGroup: ['/images/avatars/8.png'],
      status: 0, // Pending
      actions: 'view'
    },
    {
      id: 5,
      title: 'First Aid Training',
      subtitle: ' تدريب الموظفين على الإسعافات الأولية',
      leader: 'Fatma Khaled',
      avatar: '/images/avatars/3.png',
      avatarGroup: ['/images/avatars/8.png', '/images/avatars/6.png', '/images/avatars/5.png'],
      status: 2, // Completed
      actions: 'view'
    },
    {
      id: 6,
      title: 'Incident Report Review',
      subtitle: 'Review last month safety incidents',
      leader: 'Omar Samy',
      avatar: '/images/avatars/3.png',
      avatarGroup: ['/images/avatars/8.png', '/images/avatars/6.png', '/images/avatars/5.png'],
      status: 1, // In Progress
      actions: 'edit'
    }
  ]

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <AboutOverview data={data} />
      </Grid>
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <Grid container spacing={6}>
          {/* <Grid size={{ xs: 12 }}>
            <TasksTable tasks={tasksDummy} />
          </Grid> */}
          <Grid
            size={{ xs: 12 }}
            sx={{
              boxShadow: ' var(--mui-customShadows-md)'
            }}
          >
            <Corrector />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <CorrectiveActionsListView locale={locale ? locale : ''} />
          </Grid>
          {/* <Grid size={{ xs: 12 }}>
            <ActivityTimeline />
          </Grid>
          <ConnectionsTeams connections={data?.connections} teamsTech={data?.teamsTech} />
          <Grid size={{ xs: 12 }}>
            <ProjectsTable projectTable={data?.projectTable} />
          </Grid> */}
        </Grid>
      </Grid>
    </Grid>
  )
}

export default ProfileTab
