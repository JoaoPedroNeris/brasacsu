import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { DataProvider } from "./lib/data";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ChangePassword from "./pages/ChangePassword";
import Dashboard from "./pages/Dashboard";
import CalendarPage from "./pages/CalendarPage";
import Tasks from "./pages/Tasks";
import Board from "./pages/Board";
import MemberPage from "./pages/MemberPage";
import Goals from "./pages/Goals";
import Meetings from "./pages/Meetings";
import ActivityPage from "./pages/ActivityPage";
import Admin from "./pages/Admin";

function Gate() {
  const { session, me, loading, signOut } = useAuth();
  if (loading) {
    return <div className="flex h-full items-center justify-center text-slate-500">Carregando…</div>;
  }
  if (!session) return <Login />;
  if (!me || !me.active) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-sm rounded-2xl bg-white p-6 text-center shadow">
          <h1 className="mb-2 text-lg font-bold">Conta sem acesso ao board</h1>
          <p className="mb-4 text-sm text-slate-600">Sua conta ainda não está ligada a um membro do board. Fale com o João Pedro ou a Laura.</p>
          <button className="text-sm font-medium text-green-700 underline" onClick={() => void signOut()}>Sair</button>
        </div>
      </div>
    );
  }
  if (me.must_change_password) return <ChangePassword />;
  return (
    <DataProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="calendario" element={<CalendarPage />} />
          <Route path="tarefas" element={<Tasks />} />
          <Route path="board" element={<Board />} />
          <Route path="board/:id" element={<MemberPage />} />
          <Route path="metas" element={<Goals />} />
          <Route path="reunioes" element={<Meetings />} />
          <Route path="atividade" element={<ActivityPage />} />
          <Route path="admin" element={me.is_admin ? <Admin /> : <Navigate to="/" />} />
          <Route path="senha" element={<ChangePassword voluntary />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      </Routes>
    </DataProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
