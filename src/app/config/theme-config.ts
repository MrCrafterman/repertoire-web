import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

const RepertoirePreset = definePreset(Aura, {
    components: {
      button: {
        colorScheme: {
          light: {
            root: {
              primary: {
                background: '#789295',
                borderColor: '#789295',
                hoverBackground: '#6f878a',
                hoverBorderColor: '#6f878a',
                activeBackground: '#667b7e',
                activeBorderColor: '#667b7e',
                color: '#ffffff'
              }
            }
          }
        }
      }
    }
})


export const PrimeNgConfig =  {
  theme: {
    preset: RepertoirePreset,
    options: {
      darkModeSelector: 'app-dark',
      cssLayer: {
        name: 'primeng',
        order: 'theme, base, primeng'
      }
    }
  }
}
