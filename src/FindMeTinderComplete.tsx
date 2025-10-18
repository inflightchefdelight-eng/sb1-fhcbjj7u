import { useState, useMemo } from "react";
import { Heart, X, Sliders, Users, MapPin, Flame } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";

type Gender = "Homme" | "Femme" | "Non binaire";
type Status = "En couple" | "Célibataire" | "";
type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";

const ALL_SPORTS: SportKey[] = ["Padel", "Tennis", "Badminton", "Pickleball", "Course à pied", "Musculation", "Yoga", "Pilate", "CrossFit", "Squash"];
const LEVELS: Level[] = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];
const LOCATIONS = ["Grand Baie", "Pereybère", "Port Louis", "Tamarin", "Flic en Flac"];

interface ProfileSport { sport: SportKey; level: Level; }
interface UserProfile {
  id: string;
  pseudo: string;
  avatarUrl?: string;
  bio: string;
  status: Status;
  gender: Gender;
  age: number;
  sports: ProfileSport[];
  location: string;
  club: string;
}

interface FindMeTinderProps {
  currentUser: UserProfile;
  users: UserProfile[];
  likes: Record<string, Set<string>>;
  onLikeUser: (userId: string) => void;
  onSkipUser: (userId: string) => void;
}

type ViewMode = "swipe" | "pending" | "filters";

export default function FindMeTinderComplete({
  currentUser,
  users,
  likes,
  onLikeUser,
  onSkipUser,
}: FindMeTinderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("swipe");
  const [swipeAnimation, setSwipeAnimation] = useState<"left" | "right" | null>(null);
  const [matchModal, setMatchModal] = useState<UserProfile | null>(null);

  const [filters, setFilters] = useState<{
    sport?: SportKey;
    level?: Level;
    gender?: Gender;
    location?: string;
  }>({});

  const myLikes = likes[currentUser.id] || new Set();

  const pendingLikes = useMemo(() => {
    const pending: UserProfile[] = [];
    Object.keys(likes).forEach((userId) => {
      if (userId !== currentUser.id && likes[userId].has(currentUser.id) && !myLikes.has(userId)) {
        const user = users.find((u) => u.id === userId);
        if (user) pending.push(user);
      }
    });
    return pending;
  }, [likes, currentUser.id, myLikes, users]);

  const candidateProfiles = useMemo(() => {
    let filtered = users.filter((u) =>
      u.id !== currentUser.id &&
      !myLikes.has(u.id) &&
      u.sports.length > 0
    );

    if (filters.sport) {
      filtered = filtered.filter((u) => u.sports.some((s) => s.sport === filters.sport));
    }
    if (filters.level) {
      filtered = filtered.filter((u) => u.sports.some((s) => s.level === filters.level));
    }
    if (filters.gender) {
      filtered = filtered.filter((u) => u.gender === filters.gender);
    }
    if (filters.location) {
      filtered = filtered.filter((u) => u.location === filters.location);
    }

    return filtered;
  }, [users, currentUser.id, myLikes, filters]);

  const currentProfile = candidateProfiles[currentIndex];

  const handleSwipe = (direction: "left" | "right") => {
    if (!currentProfile) return;

    setSwipeAnimation(direction);

    setTimeout(() => {
      if (direction === "right") {
        onLikeUser(currentProfile.id);

        const targetLikes = likes[currentProfile.id] || new Set();
        if (targetLikes.has(currentUser.id)) {
          setMatchModal(currentProfile);
        }
      } else {
        onSkipUser(currentProfile.id);
      }

      setCurrentIndex((prev) => prev + 1);
      setSwipeAnimation(null);
    }, 300);
  };

  const handlePendingLike = (userId: string, action: "accept" | "reject") => {
    if (action === "accept") {
      onLikeUser(userId);
      const user = users.find((u) => u.id === userId);
      if (user) setMatchModal(user);
    } else {
      onSkipUser(userId);
    }
  };

  if (viewMode === "filters") {
    return (
      <div className={`h-full ${BRAND_COLORS.primary.gradient} overflow-y-auto`}>
        <div className="p-4 space-y-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setViewMode("swipe")}
              className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-black text-white">Filtres</h1>
            <button
              onClick={() => {
                setFilters({});
                setCurrentIndex(0);
                setViewMode("swipe");
              }}
              className="px-4 py-2 bg-white rounded-full text-sm font-bold shadow-lg"
            >
              Réinitialiser
            </button>
          </div>

          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl p-6 space-y-6">
            <div>
              <label className="text-sm font-bold text-gray-700 block mb-3">Sport</label>
              <select
                value={filters.sport || ""}
                onChange={(e) => {
                  setFilters({ ...filters, sport: e.target.value as SportKey || undefined });
                  setCurrentIndex(0);
                }}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none font-medium"
              >
                <option value="">Tous les sports</option>
                {ALL_SPORTS.map((sport) => (
                  <option key={sport} value={sport}>{sport}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700 block mb-3">Niveau</label>
              <select
                value={filters.level || ""}
                onChange={(e) => {
                  setFilters({ ...filters, level: e.target.value as Level || undefined });
                  setCurrentIndex(0);
                }}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none font-medium"
              >
                <option value="">Tous les niveaux</option>
                {LEVELS.map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700 block mb-3">Sexe</label>
              <select
                value={filters.gender || ""}
                onChange={(e) => {
                  setFilters({ ...filters, gender: e.target.value as Gender || undefined });
                  setCurrentIndex(0);
                }}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none font-medium"
              >
                <option value="">Tous</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
                <option value="Non binaire">Non binaire</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700 block mb-3">Localisation</label>
              <select
                value={filters.location || ""}
                onChange={(e) => {
                  setFilters({ ...filters, location: e.target.value || undefined });
                  setCurrentIndex(0);
                }}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none font-medium"
              >
                <option value="">Toutes les localisations</option>
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setViewMode("swipe")}
              className={`w-full py-4 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all`}
            >
              Appliquer les filtres ({candidateProfiles.length} profils)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "pending") {
    return (
      <div className={`h-full ${BRAND_COLORS.primary.gradient} overflow-y-auto`}>
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setViewMode("swipe")}
              className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-black text-white">En attente</h1>
            <div className="w-12" />
          </div>

          {pendingLikes.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
                <Users className="w-10 h-10 text-white" />
              </div>
              <p className="text-white text-lg font-semibold">Aucune demande en attente</p>
              <p className="text-white/70 text-sm mt-1">Les personnes qui te likent apparaîtront ici</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingLikes.map((user) => (
                <div
                  key={user.id}
                  className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden"
                >
                  <div className="flex items-center gap-4 p-4">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.pseudo}
                        className="w-20 h-20 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-gray-200 flex items-center justify-center text-2xl font-bold">
                        {user.pseudo[0].toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-black truncate">{user.pseudo}, {user.age}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {user.location}
                      </p>
                      <div className="flex gap-2 mt-1">
                        {user.sports.slice(0, 2).map((sport, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-black text-white text-xs rounded-full font-bold"
                          >
                            {sport.sport} · {sport.level}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 p-4 pt-0">
                    <button
                      onClick={() => handlePendingLike(user.id, "reject")}
                      className="flex-1 py-3 rounded-2xl border-2 border-gray-300 font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Ignorer
                    </button>
                    <button
                      onClick={() => handlePendingLike(user.id, "accept")}
                      className={`flex-1 py-3 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white font-bold shadow-lg hover:shadow-xl transition-all`}
                    >
                      Accepter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full ${BRAND_COLORS.primary.gradient} overflow-hidden flex flex-col`}>
      <div className="flex items-center justify-between p-4 flex-shrink-0">
        <button
          onClick={() => setViewMode("filters")}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
        >
          <Sliders className="w-6 h-6" />
        </button>
        <h1 className="text-white font-black text-2xl flex items-center gap-2">
          <Flame className="w-7 h-7" />
          FindMe
        </h1>
        <button
          onClick={() => setViewMode("pending")}
          className="relative w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
        >
          <Users className="w-6 h-6" />
          {pendingLikes.length > 0 && (
            <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              {pendingLikes.length}
            </span>
          )}
        </button>
      </div>

      {Object.keys(filters).length > 0 && (
        <div className="px-4 pb-2 flex-shrink-0">
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-semibold text-gray-700 flex items-center justify-between">
            <span>Filtres actifs: {candidateProfiles.length} profils</span>
            <button
              onClick={() => {
                setFilters({});
                setCurrentIndex(0);
              }}
              className="text-pink-500 hover:text-pink-600"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center px-4 py-8 overflow-hidden">
        {!currentProfile ? (
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center">
              <Heart className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Plus de profils !</h2>
            <p className="text-white/80 mb-4">Tu as tout vu pour aujourd'hui</p>
            {Object.keys(filters).length > 0 && (
              <button
                onClick={() => {
                  setFilters({});
                  setCurrentIndex(0);
                }}
                className="px-6 py-3 bg-white rounded-full font-bold shadow-lg hover:scale-105 transition-transform"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div
            className={`w-full max-w-sm transition-transform duration-300 ${
              swipeAnimation === "left" ? "-translate-x-full opacity-0" :
              swipeAnimation === "right" ? "translate-x-full opacity-0" : ""
            }`}
          >
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              <div className="relative h-96">
                {currentProfile.avatarUrl ? (
                  <img
                    src={currentProfile.avatarUrl}
                    alt={currentProfile.pseudo}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`w-full h-full ${BRAND_COLORS.primary.gradient} flex items-center justify-center`}>
                    <div className="text-white text-8xl font-black">
                      {currentProfile.pseudo[0].toUpperCase()}
                    </div>
                  </div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                  <h2 className="text-3xl font-black mb-1">
                    {currentProfile.pseudo}, {currentProfile.age}
                  </h2>
                  <p className="text-sm opacity-90 flex items-center gap-1 mb-2">
                    <MapPin className="w-4 h-4" />
                    {currentProfile.location}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <p className="text-gray-700">{currentProfile.bio || "Toujours partante pour un double."}</p>

                <div className="flex flex-wrap gap-2">
                  {currentProfile.sports.map((sport, idx) => (
                    <span
                      key={idx}
                      className={`px-4 py-2 rounded-full font-bold text-sm ${
                        idx === 0
                          ? "bg-black text-white"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {sport.sport} · {sport.level}
                    </span>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => handleSwipe("left")}
                    className="flex-1 h-16 rounded-2xl border-2 border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                  >
                    <X className="w-8 h-8 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleSwipe("right")}
                    className={`flex-1 h-16 rounded-2xl ${BRAND_COLORS.primary.gradient} flex items-center justify-center shadow-lg hover:shadow-xl transition-all`}
                  >
                    <Heart className="w-8 h-8 text-white fill-white" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {matchModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
          onClick={() => setMatchModal(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-black mb-2">C'est un Match !</h2>
            <p className="text-gray-600 mb-6">
              Vous vous êtes likés mutuellement avec {matchModal.pseudo}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setMatchModal(null)}
                className="flex-1 py-3 rounded-2xl border-2 border-gray-300 font-bold hover:bg-gray-50 transition-colors"
              >
                Continuer
              </button>
              <button
                onClick={() => setMatchModal(null)}
                className={`flex-1 py-3 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white font-bold shadow-lg hover:shadow-xl transition-all`}
              >
                Envoyer un message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
