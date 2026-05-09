module.exports = {
  // Architecture-specific ESLint rules for Inspection module
  rules: {
    // Prevent cross-layer service imports
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: './services/inspection-list.service',
            message: 'inspection-list.service can only be imported by domain layer containers'
          },
          {
            group: './services/inspection-form.service',
            message: 'inspection-form.service can only be imported by form components'
          },
          {
            group: './services/inspection-details.service',
            message: 'inspection-details.service can only be imported by details components'
          }
        ],
        paths: [
          {
            name: './services/inspection-list.service',
            importNames: ['default'],
            message: 'Use domain-specific service imports only'
          }
        ]
      }
    ],
    
    // Prevent forbidden refresh patterns
    'no-restricted-syntax': [
      'error',
      {
        selector: 'CallExpression[callee.name="setRefreshKey"][arguments.0.type="BinaryExpression"][arguments.0.operator="+"]',
        message: 'Direct refreshKey manipulation is forbidden. Use useInspectionListRefresh hook instead.'
      },
      {
        selector: 'CallExpression[callee.name="setRefreshKey"][arguments.0.type="CallExpression"][arguments.0.callee.name="Date.now"]',
        message: 'Using Date.now for refreshKey is forbidden. Use container-controlled refresh instead.'
      },
      {
        selector: 'CallExpression[callee.name="setRefreshKey"][arguments.0.type="CallExpression"][arguments.0.callee.name="Math.random"]',
        message: 'Using Math.random for refreshKey is forbidden. Use container-controlled refresh instead.'
      }
    ],
    
    // Prevent event contract violations
    'no-restricted-syntax': [
      'error',
      {
        selector: 'ArrowFunctionExpression[async=true][params.length=0]:has(CallExpression[callee.property.name="fetchInspections"])',
        message: 'Event callbacks cannot contain fetch logic. Events must be pure signals only.'
      },
      {
        selector: 'ArrowFunctionExpression[params.length=0]:has(CallExpression[callee.name="setRefreshKey"])',
        message: 'Event callbacks cannot trigger refresh directly. Use container-controlled refresh instead.'
      },
      {
        selector: 'ArrowFunctionExpression[params.length=0]:has(CallExpression[callee.name="setData"])',
        message: 'Event callbacks cannot mutate external state. Events must be pure signals only.'
      }
    ],
    
    // Ensure proper event contract types
    '@typescript-eslint/explicit-function-return-type': [
      'error',
      {
        allowExpressions: false,
        allowTypedFunctionExpressions: true,
        allowHigherOrderFunctions: false,
        allowDirectConstAssertionInArrowFunctions: false,
        allowedNames: ['onSuccess', 'onError', 'onOperationSuccess']
      }
    ],
    
    // Prevent unstable useEffect dependencies
    'react-hooks/exhaustive-deps': 'error',
    
    // Prevent service calls in presentation layer
    'no-restricted-syntax': [
      'error',
      {
        selector: 'ClassDeclaration:has(Identifier[name="InspectionTable"]) CallExpression[callee.property.name=/^(get|fetch|create|update|delete)/]',
        message: 'Presentation components cannot make API calls. Use callbacks only.'
      },
      {
        selector: 'ClassDeclaration:has(Identifier[name="InspectionTableFilters"]) CallExpression[callee.property.name=/^(get|fetch|create|update|delete)/]',
        message: 'Presentation components cannot make API calls. Use callbacks only.'
      }
    ]
  },
  
  // Override rules for specific files
  overrides: [
    {
      files: ['InspectionsListTable.tsx'],
      rules: {
        // Allow list service in container
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: './services/inspection-form.service',
                message: 'Containers cannot use form services'
              },
              {
                group: './services/inspection-details.service',
                message: 'Containers cannot use detail services'
              }
            ]
          }
        ]
      }
    },
    {
      files: ['InspectionForm.tsx'],
      rules: {
        // Allow form service in forms
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: './services/inspection-list.service',
                message: 'Forms cannot use list services'
              },
              {
                group: './services/inspection-details.service',
                message: 'Forms cannot use detail services'
              }
            ]
          }
        ]
      }
    },
    {
      files: ['InspectionDetails.tsx'],
      rules: {
        // Allow details service in details
        'no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: './services/inspection-list.service',
                message: 'Details cannot use list services'
              },
              {
                group: './services/inspection-form.service',
                message: 'Details cannot use form services'
              }
            ]
          }
        ]
      }
    }
  ]
}
