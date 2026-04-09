/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Upload from "./pages/Upload";
import Map from "./pages/Map";
import Analysis from "./pages/Analysis";
import Rescue from "./pages/Rescue";
import Dashboard from "./pages/Dashboard";
import Alerts from "./pages/Alerts";
import Sync from "./pages/Sync";
import Analytics from "./pages/Analytics";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="upload" element={<Upload />} />
          <Route path="map" element={<Map />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="rescue" element={<Rescue />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="sync" element={<Sync />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}


