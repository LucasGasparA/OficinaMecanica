import { RouterProvider } from './router/useRouter'
import { StoreProvider }  from './store/useStore'
import { ToastProvider }  from './store/useToast'
import { AppRouter }      from './router/AppRouter'

export default function App() {
  return (
    <RouterProvider>
      <StoreProvider>
        <ToastProvider>
          <AppRouter />
        </ToastProvider>
      </StoreProvider>
    </RouterProvider>
  )
}
