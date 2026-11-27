// Pengganti kecil untuk komponen Ionic yang dipakai siteplan mobile.
import { defineComponent, h, Teleport, Transition } from 'vue'

/** ionicons/icons mengekspor data URI berisi SVG; ambil SVG-nya saja. */
export const IonIcon = defineComponent({
  name: 'IonIcon',
  props: { icon: { type: String, default: '' } },
  setup: (props) => () =>
    h('ion-icon', { innerHTML: props.icon.slice(props.icon.indexOf('<svg')) }),
})

export const IonModal = defineComponent({
  name: 'IonModal',
  inheritAttrs: false,
  props: { isOpen: Boolean },
  emits: ['didDismiss'],
  setup: (props, { slots, emit, attrs }) => () =>
    h(Teleport, { to: 'body' }, [
      h(Transition, { name: 'denah-modal' }, {
        default: () =>
          props.isOpen
            ? h('div', {
                class: 'denah-root denah-modal',
                onClick: (event) => event.target === event.currentTarget && emit('didDismiss'),
              }, [
                h('div', {
                  class: ['denah-modal__box', attrs.class],
                  role: 'dialog',
                  'aria-modal': 'true',
                  'aria-label': 'Informasi Pembelian',
                }, slots.default?.()),
              ])
            : null,
      }),
    ]),
})
