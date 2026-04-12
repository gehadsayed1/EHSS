// MUI Imports
import type { Theme } from '@mui/material/styles'

const input: Theme['components'] = {
  MuiFormControl: {
    styleOverrides: {
      root: {
        '&:has(.MuiRadio-root) .MuiFormHelperText-root, &:has(.MuiCheckbox-root) .MuiFormHelperText-root, &:has(.MuiSwitch-root) .MuiFormHelperText-root':
          {
            marginInline: 0
          }
      }
    }
  },
  MuiInputBase: {
    styleOverrides: {
      root: {
        lineHeight: 1.6,
        '&.MuiInput-underline': {
          '&:before': {
            borderColor: 'var(--mui-palette-customColors-inputBorder)'
          },
          '&:not(.Mui-disabled, .Mui-error):hover:before': {
            borderColor: 'var(--mui-palette-action-active)'
          }
        },
        '&.Mui-disabled .MuiInputAdornment-root, &.Mui-disabled .MuiInputAdornment-root > *': {
          color: 'var(--mui-palette-action-disabled)'
        },
        '&:has(textarea)': {
          padding: 0
        }
      }
    }
  },
  MuiFilledInput: {
    defaultProps: {
      disableUnderline: true
    },
    styleOverrides: {
      root: {
        borderRadius: '50px',
        backgroundColor: 'var(--c1-bg-color)',
        border: '1px solid var(--mui-palette-divider)',
        boxShadow: 'var(--mui-customShadows-xs)',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          boxShadow: 'var(--mui-customShadows-sm)',
          backgroundColor: 'var(--c1-bg-color)',
          borderColor: 'var(--mui-palette-action-active)'
        },
        '&.Mui-focused': {
          backgroundColor: 'var(--c1-bg-color)',
          borderColor: 'var(--mui-palette-primary-main)',
          boxShadow: '0 0 0 3px rgb(var(--mui-palette-primary-mainChannel) / 0.12)'
        },
        '&:after': {
          borderBottom: '0px solid var(--mui-palette-text-secondary)'
        },
        '&.Mui-disabled:after': {
          borderBottomStyle: 'unset'
        },
        '&:before': {
          borderBottom: '0px solid var(--mui-palette-text-secondary)'
        },
        '&.Mui-disabled:before': {
          borderBottomStyle: 'unset'
        }

        /* '&:before': {
          borderBottom: '1px solid var(--mui-palette-text-secondary)'
        },
        '&.Mui-disabled:before': {
          borderBottomStyle: 'solid'
        } */
      },
      input: ({ theme, ownerState }) => ({
        padding: '16px 24px',
        '&:-webkit-autofill': {
          borderRadius: 'inherit',

          transition: 'background-color 5000s ease-in-out 0s'
        }
      })
    }
  },
  MuiInputLabel: {
    defaultProps: {
      shrink: true
    },
    styleOverrides: {
      root: ({ ownerState }) => ({
        ...(ownerState.variant === 'filled' && {
          '&.MuiInputLabel-shrink': {
            transform: 'translate(0px) scale(0.867)',
            position: 'relative',
            marginBottom: '4px'
          }
        })
      }),
      shrink: ({ ownerState }) => ({
        ...(ownerState.variant === 'outlined' && {
          color: 'var(--mui-palette-text-secondary)',
          transform: 'translate(14px, -8px) scale(0.867)'
        }),
        ...(ownerState.variant === 'filled' && {
          //transform: 'translate(12px, 7px) scale(0.867)',
          transform: 'translate(0px) scale(0.867)',
          position: 'relative',
          marginBottom: '4px'
        }),
        ...(ownerState.variant === 'standard' && {
          transform: 'translate(0, -1.5px) scale(0.867)'
        })
      })
    }
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        '&:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled):hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-action-active)'
        },
        '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-action-disabledBackground)'
        }
      },
      input: ({ theme, ownerState }) => ({
        padding: '16px 24px',

        ...(ownerState?.size === 'medium' && {
          '&:not(.MuiInputBase-inputMultiline, .MuiInputBase-inputAdornedStart)': {
            paddingBlock: theme.spacing(4)
          },
          height: '1.5em'
        }),
        '& ~ .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--mui-palette-customColors-inputBorder)'
        }
      }),
      notchedOutline: {
        '& legend': {
          fontSize: '0.867em'
        }
      }
    }
  },
  MuiInputAdornment: {
    styleOverrides: {
      root: {
        padding: '0 8px',
        marginRight: 0,
        color: 'var(--mui-palette-text-primary)',
        '& i, & svg': {
          fontSize: '1.25rem'
        },
        '& *': {
          color: 'inherit !important'
        }
      }
    }
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        lineHeight: 1,
        letterSpacing: 'unset',
        marginTop: '12px'
      }
    }
  }
}

export default input
