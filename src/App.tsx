import React from 'react';
import { AppShell } from './components/AppShell';
import { GabahinProvider, useGabahin } from './context/GabahinContext';
import { AdminSettingsScreen } from './screens/AdminSettingsScreen';
import { BookingScreen } from './screens/BookingScreen';
import { CalculatorScreen } from './screens/CalculatorScreen';
import { EducationScreen } from './screens/EducationScreen';
import { FarmerHomeScreen } from './screens/FarmerHomeScreen';
import { HuskBankScreen } from './screens/HuskBankScreen';
import { LoginRoleScreen } from './screens/LoginRoleScreen';
import { NotificationsHistoryScreen } from './screens/NotificationsHistoryScreen';
import { OperatorConsoleScreen } from './screens/OperatorConsoleScreen';
import { PassportScreen } from './screens/PassportScreen';
import { ReportsScreen } from './screens/ReportsScreen';
import { SessionDashboardScreen } from './screens/SessionDashboardScreen';

const ScreenRouter: React.FC = () => {
  const { activeScreen, activeRole } = useGabahin();

  if (!activeRole || activeScreen === 'masuk') {
    return <LoginRoleScreen />;
  }

  switch (activeScreen) {
    case 'beranda_petani':
      return <FarmerHomeScreen />;
    case 'pesan_antrean':
      return <BookingScreen />;
    case 'dasbor_sesi':
      return <SessionDashboardScreen />;
    case 'konsol_operator':
      return <OperatorConsoleScreen />;
    case 'kalkulator_ekonomi':
      return <CalculatorScreen />;
    case 'paspor_mutu':
      return <PassportScreen modeVerifikasiOnly={false} />;
    case 'verifikasi_paspor':
      return <PassportScreen modeVerifikasiOnly={true} />;
    case 'bank_sekam':
      return <HuskBankScreen />;
    case 'laporan_koperasi':
      return <ReportsScreen />;
    case 'pengaturan_admin':
      return <AdminSettingsScreen />;
    case 'notifikasi_riwayat':
      return <NotificationsHistoryScreen />;
    case 'edukasi':
      return <EducationScreen />;
    default:
      return <FarmerHomeScreen />;
  }
};

export default function App() {
  return (
    <GabahinProvider>
      <AppShell>
        <ScreenRouter />
      </AppShell>
    </GabahinProvider>
  );
}
