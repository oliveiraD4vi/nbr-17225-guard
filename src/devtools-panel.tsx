import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import ptBR from 'antd/es/locale/pt_BR'
import { DevToolsPanelApp } from './components/DevToolsPanelApp'
import { t } from './i18n'
import { createGuardAntTheme } from './theme/antd'
import './styles/theme.css'
import './styles/popup.css'
import './styles/devtools.css'

const root = ReactDOM.createRoot(document.getElementById('root')!)
const antTheme = createGuardAntTheme()
// The dialog under Ant Design's Modal names its close button "Close" whatever the locale; only
// aria attributes given through closable replace that name.
const modalConfig = { closable: { 'aria-label': t('shared.actions.close') } }

root.render(
  <React.StrictMode>
    <ConfigProvider locale={ptBR} theme={antTheme} modal={modalConfig}>
      <DevToolsPanelApp />
    </ConfigProvider>
  </React.StrictMode>,
)
