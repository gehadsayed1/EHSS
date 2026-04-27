// Next Imports
import { useParams, usePathname } from 'next/navigation'

// MUI Imports
import Chip from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'

// Third-party Imports
import PerfectScrollbar from 'react-perfect-scrollbar'

// Type Imports
import type { getDictionary } from '@/utils/getDictionary'
import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'

// Component Imports
import { Menu, SubMenu, MenuItem, MenuSection } from '@menu/vertical-menu'

// import { GenerateVerticalMenu } from '@components/GenerateMenu'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'

// Styled Component Imports
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'

// Menu Data Imports
// import menuData from '@/data/navigation/verticalMenuData'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

type Props = {
  dictionary: Awaited<ReturnType<typeof getDictionary>>
  scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='ri-arrow-right-s-line' />
  </StyledVerticalNavExpandIcon>
)

const VerticalMenu = ({ dictionary, scrollMenu }: Props) => {
  // Hooks
  const theme = useTheme()
  const verticalNavOptions = useVerticalNav()
  const params = useParams()
  const pathname = usePathname()

  // Vars
  const { isBreakpointReached, transitionDuration } = verticalNavOptions
  const { lang: locale } = params

  const isIncidentListActive =
    pathname.startsWith(`/${locale}/incidents`) && !pathname.includes('/actions') && !pathname.includes('/dashboard')

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  return (
    // eslint-disable-next-line lines-around-comment
    /* Custom scrollbar instead of browser scroll, remove if you want browser scroll only */
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
            className: 'bs-full overflow-y-auto overflow-x-hidden',
            onScroll: container => scrollMenu(container, false)
          }
        : {
            options: { wheelPropagation: false, suppressScrollX: true },
            onScrollY: container => scrollMenu(container, true)
          })}
    >
      {/* Incase you also want to scroll NavHeader to scroll with Vertical Menu, remove NavHeader from above and paste it below this comment */}
      {/* Vertical Menu */}
      <Menu
        popoutMenuOffset={{ mainAxis: 10 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-line' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >
        <MenuSection label={dictionary['navigation'].companyGlobalDashboard}>
          <SubMenu label={dictionary['navigation'].main} icon={<i className='ri-home-smile-line' />}>
            <MenuItem href={`/${locale}/dashboards/dashboard`}>{dictionary['navigation'].companyProfile}</MenuItem>
            <MenuItem href={`/${locale}/dashboards/crm`}>{dictionary['navigation'].crm}</MenuItem>

            {/* <MenuItem href={`/${locale}/dashboards/analytics`}>{dictionary['navigation'].analytics}</MenuItem>
          <MenuItem href={`/${locale}/dashboards/ecommerce`}>{dictionary['navigation'].eCommerce}</MenuItem>
          <MenuItem href={`/${locale}/dashboards/academy`}>{dictionary['navigation'].academy}</MenuItem>
          <MenuItem href={`/${locale}/dashboards/logistics`}>{dictionary['navigation'].logistics}</MenuItem> */}
          </SubMenu>
        </MenuSection>
        {/* MODULES VERTICAL MENU */}
        <MenuSection label={dictionary['navigation'].modules}>
          <SubMenu label={dictionary['navigation'].module1_title} icon={<i className='ri-database-2-line' />}>
            <MenuItem href={`/${locale}/master-data-compliance-management/company-info`}>
              {dictionary['navigation'].module1_services.company_info}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/safety-policy`}>
              {dictionary['navigation'].module1_services.safety_policy}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/safety-structure`}>
              {dictionary['navigation'].module1_services.safety_structure}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/licenses`}>
              {dictionary['navigation'].module1_services.licenses_management}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/contracts`}>
              {dictionary['navigation'].module1_services.contracts_management}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/external-entities`}>
              {dictionary['navigation'].module1_services.external_entities_management}
            </MenuItem>

            <MenuItem href={`/${locale}/master-data-compliance-management/employees`}>
              {dictionary['navigation'].module1_services.employees_management}
            </MenuItem>

            {/* <MenuItem href={`/${locale}/master-data-compliance-management/roles-permissions`}>
              {dictionary['navigation'].module1_services.roles_permissions}
            </MenuItem> */}

            {/* <MenuItem href={`/${locale}/master-data-compliance-management/alerts-reminders`}>
              {dictionary['navigation'].module1_services.alerts_reminders_system}
            </MenuItem> */}
          </SubMenu>
          {/* MODULE 2 */}
          <SubMenu label={dictionary['navigation'].operationsSafety} icon={<i className='ri-safe-2-line' />}>
            <MenuItem href={`/${locale}/operations-safety/work-permits`}>
              {dictionary['navigation'].module2_services.work_permits}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/inspections`}>
              {dictionary['navigation'].module2_services.inspection}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/corrective-lists`}>
              {dictionary['navigation'].module2_services['corrective-lists']}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/audit-review`}>
              {dictionary['navigation'].module2_services.audit_review}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/ehs-management`}>
              {dictionary['navigation'].module2_services.ehs_management}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/confined-spaces`}>
              {dictionary['navigation'].module2_services.confined_spaces}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/emergency-evacuation`}>
              {dictionary['navigation'].module2_services.emergency_evacuation}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/equipment-safety`}>
              {dictionary['navigation'].module2_services.equipment_safety}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/employee-observations`}>
              {dictionary['navigation'].module2_services.employee_observations}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/safety-tasks-evaluation`}>
              {dictionary['navigation'].module2_services.safety_tasks_evaluation}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/settings`}>
              {dictionary['navigation'].module2_services.settings}
            </MenuItem>

            <MenuItem href={`/${locale}/operations-safety/inspections-statistics`}>
              {dictionary['navigation'].module2_services['inspections-statistics']}
            </MenuItem>
          </SubMenu>
          {/* MODULE 3  */}
          <SubMenu
            label={dictionary['navigation'].incidentsAndInvestigation}
            icon={<i className='ri-error-warning-line' />}
          >
            <MenuItem href={`/${locale}/incidents/dashboard`}>{dictionary['navigation'].dashboard}</MenuItem>
            <MenuItem href={`/${locale}/incidents`} active={isIncidentListActive}>
              {' '}
              {dictionary['navigation'].incidentList}
            </MenuItem>
            <MenuItem href={`/${locale}/incidents/actions`}>{dictionary['navigation'].correctiveActions}</MenuItem>
          </SubMenu>
          {/* MODULE 4 */}
          <SubMenu label={dictionary['navigation'].module4_title} icon={<i className='ri-building-2-line' />}>
            <MenuItem href={`/${locale}/apps/training/dashboard`}>
              {dictionary['navigation'].trainingStatistics}
            </MenuItem>

            {/* <MenuItem href={`/${locale}/training-capacity-building/training-programs`}>
              {dictionary['navigation'].module4_services.training_programs}
            </MenuItem>

            <MenuItem href={`/${locale}/training-capacity-building/training-planning`}>
              {dictionary['navigation'].module4_services.training_planning}
            </MenuItem>

            <MenuItem href={`/${locale}/training-capacity-building/training-attendance`}>
              {dictionary['navigation'].module4_services.training_attendance}
            </MenuItem>

            <MenuItem href={`/${locale}/training-capacity-building/training-certificates`}>
              {dictionary['navigation'].module4_services.training_certificates}
            </MenuItem>

            <MenuItem href={`/${locale}/training-capacity-building/training-evaluation`}>
              {dictionary['navigation'].module4_services.training_evaluation}
            </MenuItem> */}
          </SubMenu>
          {/* MODULE 5 */}
          {/* <SubMenu label={dictionary['navigation'].module5_title} icon={<i className='ri-file-ai-2-line' />}>
            <MenuItem href={`/${locale}/reports-analytics/operational-reports`}>
              {dictionary['navigation'].module5_services.operational_reports}
            </MenuItem>

            <MenuItem href={`/${locale}/reports-analytics/incident-reports`}>
              {dictionary['navigation'].module5_services.incident_reports}
            </MenuItem>

            <MenuItem href={`/${locale}/reports-analytics/training-reports`}>
              {dictionary['navigation'].module5_services.training_reports}
            </MenuItem>

            <MenuItem href={`/${locale}/reports-analytics/executive-summaries`}>
              {dictionary['navigation'].module5_services.executive_summaries}
            </MenuItem>

            <MenuItem href={`/${locale}/reports-analytics/dashboards-kpi`}>
              {dictionary['navigation'].module5_services.dashboards_kpi}
            </MenuItem>
          </SubMenu> */}
          {/* MODULE 6 */}
          <SubMenu label={dictionary['navigation'].module6_title} icon={<i className='ri-asterisk' />}>
            <MenuItem
              href={`/${locale}/risk-management/risk-listing`}
              exactMatch={false}
              activeUrls={['/risk-management/risk-listing', '/apps/risk/']}
            >
              {dictionary['navigation'].module6_services.risk_register}
            </MenuItem>

            <MenuItem
              href={`/${locale}/risk-management/job-risk-analysis`}
              exactMatch={false}
              activeUrl='/risk-management/job-risk-analysis'
            >
              {dictionary['navigation'].module6_services.job_risk_analysis}
            </MenuItem>

            <MenuItem
              href={`/${locale}/risk-management/hazard-identification`}
              exactMatch={false}
              activeUrl='/risk-management/hazard-identification'
            >
              {dictionary['navigation'].module6_services.hazard_identification}
            </MenuItem>

            <MenuItem
              href={`/${locale}/risk-management/controls-management`}
              exactMatch={false}
              activeUrl='/risk-management/controls-management'
            >
              {dictionary['navigation'].module6_services.controls_management}
            </MenuItem>

            <MenuItem
              href={`/${locale}/risk-management/statistics`}
              exactMatch={false}
              activeUrl='/risk-management/statistics'
            >
              {dictionary['navigation'].module6_services.risk_statistics}
            </MenuItem>
          </SubMenu>
          {/* MODULE 7 */}

          <SubMenu label={dictionary['navigation'].first_aid} icon={<i className='ri-first-aid-kit-line' />}>
            <MenuItem href={`/${locale}/first-aid/dashboard`}>{dictionary['navigation'].firstAidDashboard}</MenuItem>

            <MenuItem href={`/${locale}/first-aid/boxes`}>{dictionary['navigation'].firstAidBoxes}</MenuItem>

            <MenuItem href={`/${locale}/first-aid/alerts`}>{dictionary['navigation'].firstAidAlerts}</MenuItem>
          </SubMenu>
          {/* MODULE 8 */}

          <SubMenu label={dictionary['navigation'].documentLibrary_title} icon={<i className='ri-book-open-line' />}>
            <MenuItem href={`/${locale}/document-library`}>
              {dictionary['navigation'].documentLibrary_services.documents}
            </MenuItem>
            <MenuItem href={`/${locale}/document-library/categories`}>
              {dictionary['navigation'].documentLibrary_services.categories}
            </MenuItem>
            <MenuItem href={`/${locale}/document-library/dashboard`}>
              {dictionary['navigation'].documentLibrary_services.dashboard}
            </MenuItem>
          </SubMenu>
        </MenuSection>
        <MenuSection label={dictionary['navigation'].rolesPermissions}>
          <SubMenu label={dictionary['navigation'].rolesPermissions} icon={<i className='ri-lock-2-line' />}>
            <MenuItem href={`/${locale}/apps/roles`}>{dictionary['navigation'].roles}</MenuItem>
            <MenuItem href={`/${locale}/apps/permissions`}>{dictionary['navigation'].permissions}</MenuItem>
          </SubMenu>
        </MenuSection>

        {/* <MenuSection label={dictionary['navigation'].appsPages}>
          <SubMenu label={dictionary['navigation'].frontPages} icon={<i className='ri-file-copy-line' />}>
            <MenuItem href='/front-pages/landing-page' target='_blank'>
              {dictionary['navigation'].landing}
            </MenuItem>
            <MenuItem href='/front-pages/pricing' target='_blank'>
              {dictionary['navigation'].pricing}
            </MenuItem>
            <MenuItem href='/front-pages/payment' target='_blank'>
              {dictionary['navigation'].payment}
            </MenuItem>
            <MenuItem href='/front-pages/checkout' target='_blank'>
              {dictionary['navigation'].checkout}
            </MenuItem>
            <MenuItem href='/front-pages/help-center' target='_blank'>
              {dictionary['navigation'].helpCenter}
            </MenuItem>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].eCommerce} icon={<i className='ri-shopping-bag-3-line' />}>
            <MenuItem href={`/${locale}/apps/ecommerce/dashboard`}>{dictionary['navigation'].dashboard}</MenuItem>
            <SubMenu label={dictionary['navigation'].products}>
              <MenuItem href={`/${locale}/apps/ecommerce/products/list`}>{dictionary['navigation'].list}</MenuItem>
              <MenuItem href={`/${locale}/apps/ecommerce/products/add`}>{dictionary['navigation'].add}</MenuItem>
              <MenuItem href={`/${locale}/apps/ecommerce/products/category`}>
                {dictionary['navigation'].category}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].orders}>
              <MenuItem href={`/${locale}/apps/ecommerce/orders/list`}>{dictionary['navigation'].list}</MenuItem>
              <MenuItem
                href={`/${locale}/apps/ecommerce/orders/details/5434`}
                exactMatch={false}
                activeUrl='/apps/ecommerce/orders/details'
              >
                {dictionary['navigation'].details}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].customers}>
              <MenuItem href={`/${locale}/apps/ecommerce/customers/list`}>{dictionary['navigation'].list}</MenuItem>
              <MenuItem
                href={`/${locale}/apps/ecommerce/customers/details/879861`}
                exactMatch={false}
                activeUrl='/apps/ecommerce/customers/details'
              >
                {dictionary['navigation'].details}
              </MenuItem>
            </SubMenu>
            <MenuItem href={`/${locale}/apps/ecommerce/manage-reviews`}>
              {dictionary['navigation'].manageReviews}
            </MenuItem>
            <MenuItem href={`/${locale}/apps/ecommerce/referrals`}>{dictionary['navigation'].referrals}</MenuItem>
            <MenuItem href={`/${locale}/apps/ecommerce/settings`}>{dictionary['navigation'].settings}</MenuItem>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].academy} icon={<i className='ri-graduation-cap-line' />}>
            <MenuItem href={`/${locale}/apps/academy/dashboard`}>{dictionary['navigation'].dashboard}</MenuItem>
            <MenuItem href={`/${locale}/apps/academy/my-courses`}>{dictionary['navigation'].myCourses}</MenuItem>
            <MenuItem href={`/${locale}/apps/academy/course-details`}>
              {dictionary['navigation'].courseDetails}
            </MenuItem>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].logistics} icon={<i className='ri-car-line' />}>
            <MenuItem href={`/${locale}/apps/logistics/dashboard`}>{dictionary['navigation'].dashboard}</MenuItem>
            <MenuItem href={`/${locale}/apps/logistics/fleet`}>{dictionary['navigation'].fleet}</MenuItem>
          </SubMenu>
          <MenuItem
            href={`/${locale}/apps/email`}
            exactMatch={false}
            activeUrl='/apps/email'
            icon={<i className='ri-mail-open-line' />}
          >
            {dictionary['navigation'].email}
          </MenuItem>
          <MenuItem href={`/${locale}/apps/chat`} icon={<i className='ri-wechat-line' />}>
            {dictionary['navigation'].chat}
          </MenuItem>
          <MenuItem href={`/${locale}/apps/calendar`} icon={<i className='ri-calendar-line' />}>
            {dictionary['navigation'].calendar}
          </MenuItem>
          <MenuItem href={`/${locale}/apps/kanban`} icon={<i className='ri-drag-drop-line' />}>
            {dictionary['navigation'].kanban}
          </MenuItem>
          <SubMenu label={dictionary['navigation'].invoice} icon={<i className='ri-bill-line' />}>
            <MenuItem href={`/${locale}/apps/invoice/list`}>{dictionary['navigation'].list}</MenuItem>
            <MenuItem
              href={`/${locale}/apps/invoice/preview/4987`}
              exactMatch={false}
              activeUrl='/apps/invoice/preview'
            >
              {dictionary['navigation'].preview}
            </MenuItem>
            <MenuItem href={`/${locale}/apps/invoice/edit/4987`} exactMatch={false} activeUrl='/apps/invoice/edit'>
              {dictionary['navigation'].edit}
            </MenuItem>
            <MenuItem href={`/${locale}/apps/invoice/add`}>{dictionary['navigation'].add}</MenuItem>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].user} icon={<i className='ri-user-line' />}>
            <MenuItem href={`/${locale}/apps/user/list`}>{dictionary['navigation'].list}</MenuItem>
            <MenuItem href={`/${locale}/apps/user/view`}>{dictionary['navigation'].view}</MenuItem>
          </SubMenu>
          
          <SubMenu label={dictionary['navigation'].pages} icon={<i className='ri-layout-left-line' />}>
            <MenuItem href={`/${locale}/pages/user-profile`}>{dictionary['navigation'].userProfile}</MenuItem>
            <MenuItem href={`/${locale}/pages/account-settings`}>{dictionary['navigation'].accountSettings}</MenuItem>
            <MenuItem href={`/${locale}/pages/faq`}>{dictionary['navigation'].faq}</MenuItem>
            <MenuItem href={`/${locale}/pages/pricing`}>{dictionary['navigation'].pricing}</MenuItem>
            <SubMenu label={dictionary['navigation'].miscellaneous}>
              <MenuItem href={`/${locale}/pages/misc/coming-soon`} target='_blank'>
                {dictionary['navigation'].comingSoon}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/misc/under-maintenance`} target='_blank'>
                {dictionary['navigation'].underMaintenance}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/misc/404-not-found`} target='_blank'>
                {dictionary['navigation'].pageNotFound404}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/misc/401-not-authorized`} target='_blank'>
                {dictionary['navigation'].notAuthorized401}
              </MenuItem>
            </SubMenu>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].authPages} icon={<i className='ri-shield-keyhole-line' />}>
            <SubMenu label={dictionary['navigation'].login}>
              <MenuItem href={`/${locale}/pages/auth/login-v1`} target='_blank'>
                {dictionary['navigation'].loginV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/login-v2`} target='_blank'>
                {dictionary['navigation'].loginV2}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].register}>
              <MenuItem href={`/${locale}/pages/auth/register-v1`} target='_blank'>
                {dictionary['navigation'].registerV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/register-v2`} target='_blank'>
                {dictionary['navigation'].registerV2}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/register-multi-steps`} target='_blank'>
                {dictionary['navigation'].registerMultiSteps}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].verifyEmail}>
              <MenuItem href={`/${locale}/pages/auth/verify-email-v1`} target='_blank'>
                {dictionary['navigation'].verifyEmailV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/verify-email-v2`} target='_blank'>
                {dictionary['navigation'].verifyEmailV2}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].forgotPassword}>
              <MenuItem href={`/${locale}/pages/auth/forgot-password-v1`} target='_blank'>
                {dictionary['navigation'].forgotPasswordV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/forgot-password-v2`} target='_blank'>
                {dictionary['navigation'].forgotPasswordV2}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].resetPassword}>
              <MenuItem href={`/${locale}/pages/auth/reset-password-v1`} target='_blank'>
                {dictionary['navigation'].resetPasswordV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/reset-password-v2`} target='_blank'>
                {dictionary['navigation'].resetPasswordV2}
              </MenuItem>
            </SubMenu>
            <SubMenu label={dictionary['navigation'].twoSteps}>
              <MenuItem href={`/${locale}/pages/auth/two-steps-v1`} target='_blank'>
                {dictionary['navigation'].twoStepsV1}
              </MenuItem>
              <MenuItem href={`/${locale}/pages/auth/two-steps-v2`} target='_blank'>
                {dictionary['navigation'].twoStepsV2}
              </MenuItem>
            </SubMenu>
          </SubMenu>
          <SubMenu label={dictionary['navigation'].wizardExamples} icon={<i className='ri-git-commit-line' />}>
            <MenuItem href={`/${locale}/pages/wizard-examples/checkout`}>{dictionary['navigation'].checkout}</MenuItem>
            <MenuItem href={`/${locale}/pages/wizard-examples/property-listing`}>
              {dictionary['navigation'].propertyListing}
            </MenuItem>
            <MenuItem href={`/${locale}/pages/wizard-examples/create-deal`}>
              {dictionary['navigation'].createDeal}
            </MenuItem>
          </SubMenu>
          <MenuItem href={`/${locale}/pages/dialog-examples`} icon={<i className='ri-tv-2-line' />}>
            {dictionary['navigation'].dialogExamples}
          </MenuItem>
          <SubMenu label={dictionary['navigation'].widgetExamples} icon={<i className='ri-bar-chart-box-line' />}>
            <MenuItem href={`/${locale}/pages/widget-examples/basic`}>{dictionary['navigation'].basic}</MenuItem>
            <MenuItem href={`/${locale}/pages/widget-examples/advanced`}>{dictionary['navigation'].advanced}</MenuItem>
            <MenuItem href={`/${locale}/pages/widget-examples/statistics`}>
              {dictionary['navigation'].statistics}
            </MenuItem>
            <MenuItem href={`/${locale}/pages/widget-examples/charts`}>{dictionary['navigation'].charts}</MenuItem>
            <MenuItem href={`/${locale}/pages/widget-examples/gamification`}>
              {dictionary['navigation'].gamification}
            </MenuItem>
            <MenuItem href={`/${locale}/pages/widget-examples/actions`}>{dictionary['navigation'].actions}</MenuItem>
          </SubMenu>
        </MenuSection>
        <MenuSection label={dictionary['navigation'].formsAndTables}>
          <MenuItem href={`/${locale}/forms/form-layouts`} icon={<i className='ri-layout-4-line' />}>
            {dictionary['navigation'].formLayouts}
          </MenuItem>
          <MenuItem href={`/${locale}/forms/form-validation`} icon={<i className='ri-checkbox-multiple-line' />}>
            {dictionary['navigation'].formValidation}
          </MenuItem>
          <MenuItem href={`/${locale}/forms/form-wizard`} icon={<i className='ri-git-commit-line' />}>
            {dictionary['navigation'].formWizard}
          </MenuItem>
          <MenuItem href={`/${locale}/react-table`} icon={<i className='ri-table-alt-line' />}>
            {dictionary['navigation'].reactTable}
          </MenuItem>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}/docs/user-interface/form-elements`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-radio-button-line' />}
          >
            {dictionary['navigation'].formELements}
          </MenuItem>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}/docs/user-interface/mui-table`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-table-2' />}
          >
            {dictionary['navigation'].muiTables}
          </MenuItem>
        </MenuSection>
        <MenuSection label={dictionary['navigation'].chartsMisc}>
          <SubMenu label={dictionary['navigation'].charts} icon={<i className='ri-bar-chart-2-line' />}>
            <MenuItem href={`/${locale}/charts/apex-charts`}>{dictionary['navigation'].apex}</MenuItem>
            <MenuItem href={`/${locale}/charts/recharts`}>{dictionary['navigation'].recharts}</MenuItem>
          </SubMenu>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}/docs/user-interface/foundation`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-pantone-line' />}
          >
            {dictionary['navigation'].foundation}
          </MenuItem>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}/docs/user-interface/components`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-toggle-line' />}
          >
            {dictionary['navigation'].components}
          </MenuItem>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}/docs/menu-examples/overview`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-menu-search-line' />}
          >
            {dictionary['navigation'].menuExamples}
          </MenuItem>
          <MenuItem
            href='https://themeselection.com/support'
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-lifebuoy-line' />}
          >
            {dictionary['navigation'].raiseSupport}
          </MenuItem>
          <MenuItem
            href={`${process.env.NEXT_PUBLIC_DOCS_URL}`}
            suffix={<i className='ri-external-link-line text-xl' />}
            target='_blank'
            icon={<i className='ri-book-line' />}
          >
            {dictionary['navigation'].documentation}
          </MenuItem>
          <SubMenu label={dictionary['navigation'].others} icon={<i className='ri-more-line' />}>
            <MenuItem suffix={<Chip label='New' size='small' color='info' />}>
              {dictionary['navigation'].itemWithBadge}
            </MenuItem>
            <MenuItem
              href='https://themeselection.com'
              target='_blank'
              suffix={<i className='ri-external-link-line text-xl' />}
            >
              {dictionary['navigation'].externalLink}
            </MenuItem>
            <SubMenu label={dictionary['navigation'].menuLevels}>
              <MenuItem>{dictionary['navigation'].menuLevel2}</MenuItem>
              <SubMenu label={dictionary['navigation'].menuLevel2}>
                <MenuItem>{dictionary['navigation'].menuLevel3}</MenuItem>
                <MenuItem>{dictionary['navigation'].menuLevel3}</MenuItem>
              </SubMenu>
            </SubMenu>
            <MenuItem disabled>{dictionary['navigation'].disabledMenu}</MenuItem>
          </SubMenu>
        </MenuSection> */}
      </Menu>
      {/* <Menu
        popoutMenuOffset={{ mainAxis: 10 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='ri-circle-line' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >
        <GenerateVerticalMenu menuData={menuData(dictionary)} />
      </Menu> */}
    </ScrollWrapper>
  )
}

export default VerticalMenu
