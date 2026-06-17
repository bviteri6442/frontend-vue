import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

/**
 * Tema Verde Oscuro + Blanco + Negro
 * Paleta corporativa del proyecto VersionM
 */
const verdeOscuroTheme = {
  dark: false,
  colors: {
    // Primario: Verde oscuro institucional
    primary:              '#1B5E20',
    'primary-darken-1':   '#0A3D0A',
    'primary-lighten-1':  '#2E7D32',
    'primary-lighten-2':  '#388E3C',
    'primary-lighten-3':  '#4CAF50',

    // Secundario: Verde medio
    secondary:            '#2E7D32',
    'secondary-darken-1': '#1B5E20',
    'secondary-lighten-1':'#43A047',

    // Fondos
    background:           '#F9FBF9',
    surface:              '#FFFFFF',
    'surface-variant':    '#E8F5E9',
    'surface-bright':     '#FFFFFF',

    // Texto
    'on-primary':         '#FFFFFF',
    'on-secondary':       '#FFFFFF',
    'on-background':      '#1A1A1A',
    'on-surface':         '#1A1A1A',
    'on-surface-variant': '#2E5E31',

    // Semánticos
    error:                '#C62828',
    'error-lighten-1':    '#EF5350',
    warning:              '#E65100',
    success:              '#1B5E20',
    info:                 '#01579B',

    // Bordes
    outline:              '#A5D6A7',
    'outline-variant':    '#C8E6C9',
  }
}

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'verdeOscuroTheme',
    themes: { verdeOscuroTheme }
  },
  defaults: {
    VBtn: {
      rounded: 'lg',
      elevation: 0
    },
    VCard: {
      rounded: 'xl',
      elevation: 1
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg'
    },
    VSelect: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg'
    },
    VAutocomplete: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg'
    },
    VTextarea: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg'
    },
    VDataTable: {
      density: 'comfortable'
    }
  },
  icons: {
    defaultSet: 'mdi'
  }
})

export default vuetify
