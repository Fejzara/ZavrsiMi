import { useState, useEffect } from "react";
import BadgeManagement from "../components/BadgeManagement";
import { getCurrentUser } from "../lib/api";
import { Loader } from "lucide-react";

export default function AdminBadgesPage() {
  const [user, setUser] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  if (loading) return <Loader className="animate-spin" />;

  if (!user?.admin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-red-600">Nemate pristup ovoj stranici</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin - Upravljanje Badge-ima</h1>

      <div className="bg-white p-6 rounded-lg shadow mb-6 space-y-4">
        <h2 className="text-xl font-semibold">Izaberite korisnika</h2>
        <input
          type="text"
          placeholder="Unesite ID korisnika..."
          value={selectedUserId}
          onChange={(e) => setSelectedUserId(e.target.value)}
          className="w-full border rounded p-2"
        />
      </div>

      {selectedUserId && (
        <BadgeManagement userId={selectedUserId} />
      )}

      {!selectedUserId && (
        <div className="bg-gray-100 p-6 rounded text-center text-gray-600">
          Molim izaberite korisnika da počnete
        </div>
      )}
    </div>
  );
}

