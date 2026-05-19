import { useEffect, useState } from "react";
import { getAllBadges, assignBadgeToUser, removeBadgeFromUser, getUserBadges } from "../lib/api";
import { Trash2, Save } from "lucide-react";

export default function BadgeManagement({ userId }) {
  const [badges, setBadges] = useState([]);
  const [userBadges, setUserBadges] = useState([]);
  const [selectedBadge, setSelectedBadge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [allBadgesData, userBadgesData] = await Promise.all([
          getAllBadges(),
          getUserBadges(userId),
        ]);
        setBadges(allBadgesData);
        setUserBadges(userBadgesData);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchData();
    }
  }, [userId]);

  const handleAssignBadge = async () => {
    if (!selectedBadge) {
      setError("Molim izaberite badge");
      return;
    }

    try {
      setLoading(true);
      await assignBadgeToUser(userId, selectedBadge);
      setSuccess("Badge je uspješno dodijeljen");
      setSelectedBadge(null);

      // Refresh user badges
      const updated = await getUserBadges(userId);
      setUserBadges(updated);
    } catch (err) {
      console.error("Error assigning badge:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBadge = async (userBadgeId) => {
    try {
      setLoading(true);
      await removeBadgeFromUser(userBadgeId);
      setSuccess("Badge je uspješno uklonjen");

      // Refresh user badges
      const updated = await getUserBadges(userId);
      setUserBadges(updated);
    } catch (err) {
      console.error("Error removing badge:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter out badges that user already has
  const assignedBadgeIds = new Set(userBadges.map((ub) => ub.badgeId));
  const availableBadges = badges.filter((b) => !assignedBadgeIds.has(b.id));

  return (
    <div className="space-y-6 bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold">Upravljanje Badge-ima</h2>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 p-3 rounded">{success}</div>}

      {/* Assign Badge Section */}
      <div className="space-y-3">
        <h3 className="font-semibold">Dodijeli Badge</h3>
        <select
          value={selectedBadge || ""}
          onChange={(e) => setSelectedBadge(e.target.value)}
          className="w-full border rounded p-2"
          disabled={loading || availableBadges.length === 0}
        >
          <option value="">Izaberite badge...</option>
          {availableBadges.map((badge) => (
            <option key={badge.id} value={badge.id}>
              {badge.name} - {badge.description}
            </option>
          ))}
        </select>
        <button
          onClick={handleAssignBadge}
          disabled={loading || !selectedBadge}
          className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <Save size={18} /> Dodijeli
        </button>
      </div>

      {/* Current Badges Section */}
      <div className="space-y-3">
        <h3 className="font-semibold">Trenutni Badge-i</h3>
        <div className="space-y-2">
          {userBadges.length === 0 ? (
            <p className="text-gray-500">Nema badge-a</p>
          ) : (
            userBadges.map((ub) => (
              <div
                key={ub.id}
                className="flex items-center justify-between bg-blue-50 p-3 rounded border border-blue-200"
              >
                <div className="flex items-center gap-2">
                  {ub.badge?.icon && (
                    <img src={ub.badge.icon} alt={ub.badge.name} className="w-5 h-5" />
                  )}
                  <span className="font-medium">{ub.badge?.name}</span>
                </div>
                <button
                  onClick={() => handleRemoveBadge(ub.id)}
                  disabled={loading}
                  className="text-red-500 hover:text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
