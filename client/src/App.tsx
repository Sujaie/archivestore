import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { BroadcastAudioProvider } from './hooks/useBroadcastAudio';
import { AuthProvider } from './context/AuthContext';
import { SavedProvider } from './context/SavedContext';
import { CartPreviewProvider } from './context/CartPreviewContext';
import { BroadcastProvider, useBroadcast } from './context/BroadcastContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { CustomCursor } from './components/CustomCursor';
import { ChannelTransition } from './components/ChannelTransition';
import { CommandDock } from './components/CommandDock';
import { ProtectedRoute } from './components/ProtectedRoute';
import { NoirHeroPage } from './pages/NoirHeroPage';
import { DomeHubPage } from './pages/DomeHubPage';
import { ChannelPage } from './pages/ChannelPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { OrdersPage } from './pages/OrdersPage';
import { NotFoundPage } from './pages/NotFoundPage';

function BroadcastViewport({ children }: { children: React.ReactNode }) {
  const { transitionPhase } = useBroadcast();

  const scaleStyle: React.CSSProperties | undefined =
    transitionPhase === 'unveil'
      ? { animation: 'sceneUnveilScale 220ms cubic-bezier(0.16, 1, 0.3, 1) forwards' }
      : undefined;

  return (
    <div style={scaleStyle}>
      {children}
      <style>{`
        @keyframes sceneUnveilScale {
          0% { transform: scale(1.03); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <BroadcastAudioProvider>
        <AuthProvider>
          <SavedProvider>
            <CartPreviewProvider>
            <BroadcastProvider>
              <SmoothScrollProvider>
                <CustomCursor />
                <ChannelTransition />

                <BroadcastViewport>
                  <Routes>
                    <Route path="/" element={<NoirHeroPage />} />
                    <Route path="/hub" element={<DomeHubPage />} />
                    <Route path="/channel/:slug" element={<ChannelPage />} />
                    <Route path="/product/:slug" element={<ProductDetailPage />} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders"
                      element={
                        <ProtectedRoute>
                          <OrdersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders/:orderNumber"
                      element={
                        <ProtectedRoute>
                          <OrderConfirmationPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </BroadcastViewport>

                <CommandDock />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    style: {
                      background: '#070707',
                      color: '#F2F2F2',
                      border: '1px solid rgba(255,255,255,0.22)',
                      borderRadius: '0px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '11px',
                      letterSpacing: '0.08em',
                    },
                  }}
                />
              </SmoothScrollProvider>
            </BroadcastProvider>
          </CartPreviewProvider>
          </SavedProvider>
        </AuthProvider>
      </BroadcastAudioProvider>
    </BrowserRouter>
  );
}

export default App;
