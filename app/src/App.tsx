import { HashRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ProfileProvider } from "./context/ProfileContext";
import RequireProfile from "./components/RequireProfile";
import Homepage from "./pages/Homepage";
import ProfileCreation from "./pages/ProfileCreation";
import OfficeProfile from "./pages/OfficeProfile";
import Layout from "./components/Layout";
import MorningBrief from "./pages/MorningBrief";
import CitizenDesk from "./pages/CitizenDesk";
import WarDesk from "./pages/WarDesk";
import ConstituencyMap from "./pages/ConstituencyMap";
import Ledger from "./pages/Ledger";
import Oracle from "./pages/Oracle";
import Relationships from "./pages/Relationships";
import MediaMonitor from "./pages/MediaMonitor";
import DocumentVault from "./pages/DocumentVault";
import ElectionMode from "./pages/ElectionMode";
import VolunteerOS from "./pages/VolunteerOS";

function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/onboarding" element={<ProfileCreation mode="create" />} />

            <Route element={<RequireProfile />}>
              <Route path="/app" element={<Layout />}>
                <Route index element={<MorningBrief />} />
                <Route path="citizen-desk" element={<CitizenDesk />} />
                <Route path="war-desk" element={<WarDesk />} />
                <Route path="constituency-map" element={<ConstituencyMap />} />
                <Route path="ledger" element={<Ledger />} />
                <Route path="oracle" element={<Oracle />} />
                <Route path="relationships" element={<Relationships />} />
                <Route path="media-monitor" element={<MediaMonitor />} />
                <Route path="document-vault" element={<DocumentVault />} />
                <Route path="election-mode" element={<ElectionMode />} />
                <Route path="volunteer-os" element={<VolunteerOS />} />
                <Route path="profile" element={<OfficeProfile />} />
              </Route>
            </Route>
          </Routes>
        </HashRouter>
      </ProfileProvider>
    </AuthProvider>
  );
}

export default App;
