import { useEffect, Suspense, lazy } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { AuthProvider, useAuth } from '@/features/auth/components/auth-provider';
import useAddMovieStore from '@/features/movies/stores/add-movie-store';
import useMarkWatchedStore from '@/features/movies/stores/mark-watched-store';
import Login from '@/features/auth/components/login';
import VerifyEmailGate from '@/features/auth/components/verify-email-gate';
const Dashboard = lazy(() => import('@/features/dashboard/pages/dashboard-page'));
const SearchPage = lazy(() => import('@/features/search/pages/search-page'));
const StatsPage = lazy(() => import('@/features/stats/pages/stats-page'));
const AlbumsPage = lazy(() => import('@/features/albums/pages/albums-page'));
const AlbumDetailPage = lazy(() => import('@/features/albums/pages/album-detail-page'));
const MovieDetailPage = lazy(() => import('@/features/movies/pages/movie-detail-page'));
const PersonDetailPage = lazy(() => import('@/features/search/pages/person-detail-page'));
const ReleaseCalendarPage = lazy(() => import('@/features/calendar/pages/release-calendar-page'));
const MemberProfilePage = lazy(() => import('@/features/profile/pages/member-profile-page'));
const AccountSecurityPage = lazy(() => import('@/features/auth/pages/account-security-page'));
const NotFoundPage = lazy(() => import('@/shared/pages/not-found-page'));
const loadAddMovieModal = () => import('@/features/movies/components/add-movie-modal');
const loadMarkWatchedDialog = () => import('@/features/movies/components/mark-watched-dialog');
import Layout from '@/app/components/layout';
import SplashScreen from '@/shared/components/feedback/splash-screen';
import Loading from '@/shared/components/ui/loading';
import ErrorBoundary from '@/shared/components/feedback/error-boundary';
import { useAppInit } from '@/app/use-app-init';
import ToastContainer from '@/shared/components/feedback/toast-container';
import AlertContainer from '@/shared/components/feedback/alert-container';

import LazyDialog from '@/shared/components/ui/lazy-dialog';
import ErrorState from '@/shared/components/ui/error-state';
import useMovieStore from '@/features/movies/stores/movie-store';

// Tiêu đề tab theo route (WCAG 2.4.2); nhãn khớp với nav trong shared/config/navigation.ts.
function getRouteTitle(pathname: string): string {
  if (pathname.startsWith('/movie/')) return 'Chi tiết phim';
  if (pathname.startsWith('/person/')) return 'Chi tiết nghệ sĩ';
  if (pathname.startsWith('/albums/')) return 'Chi tiết album';
  if (pathname.startsWith('/albums')) return 'Album';
  if (pathname.startsWith('/search')) return 'Tìm phim';
  if (pathname.startsWith('/stats')) return 'Thống kê';
  if (pathname.startsWith('/calendar')) return 'Lịch';
  if (pathname.startsWith('/profile/')) return 'Hồ sơ thành viên';
  if (pathname.startsWith('/settings/account')) return 'Tài khoản';
  return 'Thư viện';
}

// Fade mount 200ms mỗi điều hướng (fallback cho hero transition).
function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    document.title = `${getRouteTitle(location.pathname)} | CineMOB`;
  }, [location.pathname]);

  // PUSH/REPLACE luôn mở từ đỉnh trang; POP để browser + use-scroll-restore xử lý.
  useEffect(() => {
    if (navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, navigationType]);

  return (
    <div key={location.pathname} className="motion-safe:animate-page-enter">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/movie/:id" element={<MovieDetailPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/albums" element={<AlbumsPage />} />
        <Route path="/albums/:albumId" element={<AlbumDetailPage />} />
        <Route path="/person/:personId" element={<PersonDetailPage />} />
        <Route path="/calendar" element={<ReleaseCalendarPage />} />
        <Route path="/profile/:uid" element={<MemberProfilePage />} />
        <Route path="/settings/account" element={<AccountSecurityPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

function MainApp() {
  const {
    user,
    loading: authLoading,
    error: authError,
    retryAuth,
    registrationProfilePending,
  } = useAuth();
  const isAddMovieOpen = useAddMovieStore((state) => state.isOpen);
  const modalOwnerUid = useAddMovieStore((state) => state.ownerUid);
  const closeAddModal = useAddMovieStore((state) => state.closeAddModal);
  const isMarkWatchedOpen = useMarkWatchedStore((state) => state.isOpen);
  const markWatchedOwnerUid = useMarkWatchedStore((state) => state.ownerUid);
  const closeMarkWatched = useMarkWatchedStore((state) => state.closeMarkWatched);
  const collectionUid = useMovieStore((state) => state.activeUid);
  useAppInit();
  if (authLoading) return <SplashScreen />;
  if (authError)
    return (
      <ErrorState
        title={authError}
        description="Thử xác thực lại để tiếp tục."
        retry={{ label: 'Thử lại', onClick: retryAuth }}
      />
    );
  if (!user) return <Login />;
  if (!user.emailVerified || registrationProfilePending) return <VerifyEmailGate />;
  return (
    <Layout key={user.uid}>
      <ErrorBoundary>
        <Suspense fallback={<Loading contain text="Đang tải trang…" />}>
          {collectionUid === user.uid ? (
            <AnimatedRoutes />
          ) : (
            <Loading contain text="Đang tải thư viện…" />
          )}
        </Suspense>
      </ErrorBoundary>
      <LazyDialog
        open={isAddMovieOpen && modalOwnerUid === user.uid}
        onClose={closeAddModal}
        title="Thông tin phim"
        loader={loadAddMovieModal}
        componentProps={{}}
        size="4xl"
        presentation="fullscreen-mobile"
      />
      <LazyDialog
        open={isMarkWatchedOpen && markWatchedOwnerUid === user.uid}
        onClose={closeMarkWatched}
        title="Đánh dấu đã xem"
        loader={loadMarkWatchedDialog}
        componentProps={{}}
        size="md"
        presentation="sheet"
      />
    </Layout>
  );
}
function App() {
  return (
    <Router>
      <AuthProvider>
        <MainApp />
        <ToastContainer />
        <AlertContainer />
      </AuthProvider>
    </Router>
  );
}
export default App;
