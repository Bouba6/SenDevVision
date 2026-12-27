import { Route, Routes } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import AboutPage from "@/pages/About";
import ContactPage from "@/pages/Contact";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import PrivacyPage from "@/pages/Privacy";
import ServiceDetailPage from "@/pages/ServiceDetail";
import ServicesPage from "@/pages/Services";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="accueil" element={<Home />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="service/:serviceId" element={<ServiceDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="apropos" element={<AboutPage />} />
        <Route path="confidentialite" element={<PrivacyPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
