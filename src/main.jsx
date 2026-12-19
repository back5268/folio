import { resumeSession } from './stores/session'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/lora'
import './styles/globals.css'
import './styles/forms.css'
import App from './App'
import { bootstrap } from './stores/useFolio'
import { CatalogProvider } from './hooks/useCatalog'

const root = createRoot(document.getElementById('root'))
root.render(
  <p className="p-8" role="status">
    Đang mở Folio…
  </p>,
)
bootstrap()
  .then(resumeSession)
  .then(() =>
    root.render(
      <StrictMode>
        <BrowserRouter>
          <CatalogProvider>
            <App />
          </CatalogProvider>
        </BrowserRouter>
      </StrictMode>,
    ),
  )
  .catch((error) =>
    root.render(
      <main className="container-folio">
        <h1>Không thể mở dữ liệu</h1>
        <p>Kiểm tra quyền lưu trữ của trình duyệt. Hãy giữ nguyên dữ liệu trang web.</p>
        <small>{error.message}</small>
        <div>
          <button className="btn mt-4" onClick={() => location.reload()}>
            Thử lại
          </button>
        </div>
      </main>,
    ),
  )
