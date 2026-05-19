import { useEffect, useState } from "react";
import { getUserBadges } from "../lib/api";
import { Loader } from "lucide-react";

export default function UserBadges({ userId }) {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBadges = async () => {
      try {
        setLoading(true);
        const data = await getUserBadges(userId);
        setBadges(data);
      } catch (err) {
        console.error("Error fetching badges:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchBadges();
    }
  }, [userId]);

  if (loading) return <Loader className="animate-spin" />;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="flex flex-wrap gap-2">
      {badges.length === 0 ? (
        <p className="invisible">Nema badge-a</p>
      ) : (
        badges.map((ub) => (
          <div
            key={ub.id}
            
          >
            {ub.badge?.icon && (
              <div className="relative group">
                <img src={ub.badge.icon} alt={ub.badge.name} className="w-5 h-5 cursor-help" />
                {ub.badge?.description && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-10">
                    {ub.badge.description}
                  </div>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
