import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { App as AntdApp, ConfigProvider } from 'antd'
import { AppRouter } from './router'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#0f766e',
          borderRadius: 14,
          fontFamily:
            'Avenir Next, SF Pro Display, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif',
          colorBgLayout: '#f3f7f6',
        },
      }}
    >
      <AntdApp>
        <QueryClientProvider client={queryClient}>
          <AppRouter />
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  )
}

export default App
