import React, { useState, useMemo, useCallback } from "react";
import { Heart, X, Sliders, ArrowLeft, Flame, Star } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";

type Gender = "Homme" | "Femme" | "Non binaire";
type Status = "En couple" | "Célibataire" | "";
type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type SessionStatus = "ouverte" | "fermée" | "terminée" | "annulée";

const ALL_SPORTS: SportKey[] = ["Padel", "Tennis", "Badminton", "Pickleball", "Course à pied", "Musculation", "Yoga", "Pilate", "CrossFit", "Squash"];
const LEVELS: Level[] = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];

interface ProfileSport { sport: SportKey; level: Level; }
interface DayAvailability { day: string; slots: string[]; }
interface UserProfile {
  id: string;
  pseudo: string;
  password: string;
  avatarUrl?: string;
  extraPhotos: string[];
  bio: string;
  status: Status;
  gender: Gender;
  age: number;
  sports: ProfileSport[];
  availability: DayAvailability[];
  location: string;
  radiusKm: number;
  club: string;
}

interface Session {
  id: string;
  creatorId: string;
  sport: SportKey;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  club: string;
  maxParticipants: number;
  participants: string[];
  level: Level;
  isPublic: boolean;
  isCoached: boolean;
  coachId?: string;
  status: SessionStatus;
  result?: { score?: string; winnerId?: string; notes?: string; photo?: string; };
  boostedBy: string[];
}

interface FindMeTinderProps {
  currentUser: UserProfile;
  candidateProfiles: UserProfile[];
  users: UserProfile[];
  likes: Record<string, Set<string>>;
  myLikes: Set<string>;
  myMutuals: Set<string>;
  sessions: Session[];
  onLikeUser: (userId: string) => void;
  onJoinSession: (sessionId: string) => void;
  onBack: () => void;
}

export default function FindMeTinder({
  currentUser,
  candidateProfiles,
  users,
  likes,
  myLikes,
  myMutuals,
  sessions,
  onLikeUser,
  onJoinSession,
  onBack,
}: FindMeTinderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"swipe" | "pending">("swipe");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<{
    sport?: SportKey;
    level?: Level;
    gender?: Gender;
    ageMin?: number;
    ageMax?: number;
    status?: Status
  }>({});
  const [matchModal, setMatchModal] = useState<string | null>(null);
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);

  const filteredProfiles = useMemo(() => {
    let list = candidateProfiles;
    if (filters.sport) list = list.filter((u) => u.sports.some((s) => s.sport === filters.sport));
    if (filters.level) list = list.filter((u) => u.sports.some((s) => s.level === filters.level));
    if (filters.gender) list = list.filter((u) => u.gender === filters.gender);
    if (filters.ageMin) list = list.filter((u) => u.age >= filters.ageMin!);
    if (filters.ageMax) list = list.filter((u) => u.age <= filters.ageMax!);
    if (filters.status) list = list.filter((u) => u.status === filters.status);
    return list;
  }, [candidateProfiles, filters]);

  const currentProfile = filteredProfiles[currentIndex];

  const pendingLikesFromOthers = useMemo(() => {
    return users.filter((u) => {
      const theirLikes = likes[u.id] ?? new Set();
      return theirLikes.has(currentUser.id) && !myLikes.has(u.id);
    });
  }, [users, likes, myLikes, currentUser.id]);

  const pendingMyLikes = useMemo(() => {
    return users.filter((u) => myLikes.has(u.id) && !myMutuals.has(u.id));
  }, [users, myLikes, myMutuals]);

  const goToNextProfile = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = prev + 1;
      return next >= filteredProfiles.length ? 0 : next;
    });
  }, [filteredProfiles.length]);

  const handleLike = useCallback(() => {
    if (!currentProfile) return;

    setSwipeDirection("right");
    setTimeout(() => {
      onLikeUser(currentProfile.id);

      const targetLikes = likes[currentProfile.id] ?? new Set();
      const isMutual = targetLikes.has(currentUser.id);

      if (isMutual) {
        setMatchModal(currentProfile.id);
      } else {
        goToNextProfile();
      }
      setSwipeDirection(null);
    }, 300);
  }, [currentProfile, likes, currentUser.id, goToNextProfile, onLikeUser]);

  const handlePass = useCallback(() => {
    if (!currentProfile) return;

    setSwipeDirection("left");
    setTimeout(() => {
      goToNextProfile();
      setSwipeDirection(null);
    }, 300);
  }, [currentProfile, goToNextProfile]);

  const overlapSports = useMemo(() => {
    return new Set(currentUser.sports.map((s) => s.sport));
  }, [currentUser.sports]);

  if (viewMode === "pending") {
    return (
      <div className={`min-h-screen ${BRAND_COLORS.primary.gradient} p-6`}>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Fit en attente</h2>
            <button
              onClick={() => setViewMode("swipe")}
              className="px-4 py-2 bg-white rounded-full shadow-lg hover:scale-105 transition-transform font-semibold"
            >
              Retour
            </button>
          </div>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-6 h-6 text-white" />
              <h3 className="text-xl font-bold text-white">
                Ils t'ont fité ({pendingLikesFromOthers.length})
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {pendingLikesFromOthers.map((u) => (
                <div
                  key={u.id}
                  className="bg-white rounded-3xl shadow-xl overflow-hidden hover:scale-105 transition-transform"
                >
                  {u.avatarUrl && (
                    <img
                      src={u.avatarUrl}
                      className="w-full h-48 object-cover"
                      alt={u.pseudo}
                    />
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-lg">{u.pseudo}, {u.age}</div>
                      <span className={`text-xs px-3 py-1 rounded-full ${BRAND_COLORS.primary.gradient} text-white`}>
                        {u.location}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{u.bio}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {u.sports.slice(0, 2).map((s) => (
                        <span
                          key={s.sport}
                          className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700"
                        >
                          {s.sport}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        onLikeUser(u.id);
                        setViewMode("swipe");
                      }}
                      className={`w-full py-3 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-bold hover:shadow-lg transition-shadow`}
                    >
                      Fit Match 💖
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-6 h-6 text-white" />
              <h3 className="text-xl font-bold text-white">
                En attente de réponse ({pendingMyLikes.length})
              </h3>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {pendingMyLikes.map((u) => (
                <div
                  key={u.id}
                  className="bg-white/90 rounded-2xl shadow-lg overflow-hidden"
                >
                  {u.avatarUrl && (
                    <img
                      src={u.avatarUrl}
                      className="w-full h-32 object-cover"
                      alt={u.pseudo}
                    />
                  )}
                  <div className="p-3">
                    <div className="font-semibold text-sm">{u.pseudo}, {u.age}</div>
                    <div className="text-xs text-gray-500">{u.location}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className={`min-h-screen ${BRAND_COLORS.primary.gradient} flex items-center justify-center p-6`}>
        <div className="bg-white rounded-3xl shadow-2xl p-8 text-center max-w-md">
          <div className="text-6xl mb-4">😔</div>
          <h2 className="text-2xl font-bold mb-3">Plus personne ici</h2>
          <p className="text-gray-600 mb-6">
            Aucun profil ne correspond à tes critères pour le moment.
          </p>
          <button
            onClick={() => setViewMode("pending")}
            className={`w-full py-3 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-bold hover:shadow-lg transition-shadow`}
          >
            Voir les Fit en attente
          </button>
        </div>
      </div>
    );
  }

  const matchedUser = matchModal ? users.find((u) => u.id === matchModal) : null;
  const matchedSessions = matchModal ? sessions.filter((s) => s.creatorId === matchModal && s.status === "ouverte") : [];

  return (
    <div className={`min-h-screen ${BRAND_COLORS.primary.gradient} flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <button
          onClick={onBack}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3 text-white font-bold text-xl">
          <Flame className="w-7 h-7" />
          FindMe
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
          >
            <Sliders className="w-6 h-6" />
          </button>
          <button
            onClick={() => setViewMode("pending")}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform relative"
          >
            <Heart className="w-6 h-6 text-pink-500" />
            {pendingLikesFromOthers.length > 0 && (
              <span className={`absolute -top-1 -right-1 w-5 h-5 ${BRAND_COLORS.primary.bg} text-white text-xs rounded-full flex items-center justify-center font-bold`}>
                {pendingLikesFromOthers.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mx-4 mb-4 bg-white rounded-3xl shadow-2xl p-6 animate-slideDown">
          <h3 className="font-bold text-lg mb-4">Filtres</h3>
          <div className="grid gap-4">
            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Sport</label>
              <select
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-rose-500 outline-none"
                value={filters.sport ?? ""}
                onChange={(e) => setFilters({ ...filters, sport: e.target.value as SportKey || undefined })}
              >
                <option value="">Tous</option>
                {ALL_SPORTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Niveau</label>
              <select
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-rose-500 outline-none"
                value={filters.level ?? ""}
                onChange={(e) => setFilters({ ...filters, level: e.target.value as Level || undefined })}
              >
                <option value="">Tous</option>
                {LEVELS.map((lv) => (
                  <option key={lv} value={lv}>{lv}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-gray-700 block mb-2">Genre</label>
              <select
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-rose-500 outline-none"
                value={filters.gender ?? ""}
                onChange={(e) => setFilters({ ...filters, gender: e.target.value as Gender || undefined })}
              >
                <option value="">Tous</option>
                <option>Homme</option>
                <option>Femme</option>
                <option>Non binaire</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Âge min</label>
                <input
                  type="number"
                  min={18}
                  placeholder="18"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-rose-500 outline-none"
                  value={filters.ageMin ?? ""}
                  onChange={(e) => setFilters({ ...filters, ageMin: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Âge max</label>
                <input
                  type="number"
                  max={100}
                  placeholder="100"
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-rose-500 outline-none"
                  value={filters.ageMax ?? ""}
                  onChange={(e) => setFilters({ ...filters, ageMax: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>
            </div>

            <button
              onClick={() => setShowFilters(false)}
              className={`w-full py-3 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-bold hover:shadow-lg transition-shadow`}
            >
              Appliquer les filtres
            </button>
          </div>
        </div>
      )}

      {/* Card Stack */}
      <div className="flex-1 flex items-center justify-center px-4 pb-24">
        <div className="relative w-full max-w-sm" style={{ height: "600px" }}>
          {/* Shadow cards */}
          {filteredProfiles.slice(currentIndex + 1, currentIndex + 3).map((profile, idx) => (
            <div
              key={profile.id}
              className="absolute inset-0 bg-white rounded-3xl shadow-xl"
              style={{
                transform: `scale(${1 - (idx + 1) * 0.05}) translateY(${(idx + 1) * -10}px)`,
                zIndex: 10 - idx,
                opacity: 0.5,
              }}
            />
          ))}

          {/* Current card */}
          <div
            className={`absolute inset-0 bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 ${
              swipeDirection === "left" ? "translate-x-[-120%] rotate-[-20deg] opacity-0" :
              swipeDirection === "right" ? "translate-x-[120%] rotate-[20deg] opacity-0" : ""
            }`}
            style={{ zIndex: 20 }}
          >
            {/* Profile Image */}
            <div className="relative h-[70%]">
              {currentProfile.avatarUrl ? (
                <img
                  src={currentProfile.avatarUrl}
                  className="w-full h-full object-cover"
                  alt={currentProfile.pseudo}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-rose-300 to-orange-300" />
              )}

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Info overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <div className="flex items-end justify-between">
                  <div>
                    <h2 className="text-3xl font-bold mb-1">
                      {currentProfile.pseudo}, {currentProfile.age}
                    </h2>
                    <div className="flex items-center gap-2 text-sm">
                      <span>{currentProfile.location}</span>
                      <span>•</span>
                      <span>{currentProfile.club}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="h-[30%] p-6 overflow-y-auto">
              <p className="text-gray-700 mb-4">{currentProfile.bio || "Aucune bio"}</p>

              <div className="flex flex-wrap gap-2">
                {currentProfile.sports.map((s) => (
                  <span
                    key={s.sport}
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      overlapSports.has(s.sport)
                        ? `${BRAND_COLORS.primary.gradient} text-white`
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {s.sport} • {s.level}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
        <div className="max-w-sm mx-auto flex items-center justify-center gap-6">
          <button
            onClick={handlePass}
            className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform border-2 border-gray-200"
          >
            <X className="w-8 h-8 text-gray-400" />
          </button>

          <button
            onClick={handleLike}
            className={`w-20 h-20 ${BRAND_COLORS.primary.gradient} rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform`}
          >
            <Heart className="w-10 h-10 text-white fill-white" />
          </button>
        </div>
      </div>

      {/* Match Modal */}
      {matchModal && matchedUser && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn"
          onClick={() => setMatchModal(null)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="text-7xl mb-4">🎉</div>
              <h3 className="text-3xl font-bold bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent mb-2">
                C'est un Match !
              </h3>
              <p className="text-gray-600">
                Vous êtes maintenant connectés avec <span className="font-bold">{matchedUser.pseudo}</span>
              </p>
            </div>

            {matchedSessions.length > 0 && (
              <div className="mb-6">
                <h4 className="font-bold mb-3">Sessions disponibles :</h4>
                <div className="space-y-2">
                  {matchedSessions.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 bg-gradient-to-r from-pink-50 to-blue-50 rounded-2xl border border-pink-200"
                    >
                      <div className="font-semibold mb-1">{s.title}</div>
                      <div className="text-sm text-gray-600 mb-3">
                        {s.sport} • {s.date} à {s.time}
                      </div>
                      <button
                        onClick={() => {
                          onJoinSession(s.id);
                          setMatchModal(null);
                        }}
                        className={`w-full py-2 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-semibold hover:shadow-lg transition-shadow`}
                      >
                        Rejoindre
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => setMatchModal(null)}
              className="w-full py-3 rounded-full bg-gray-100 font-semibold hover:bg-gray-200 transition-colors"
            >
              Continuer à swiper
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out;
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
