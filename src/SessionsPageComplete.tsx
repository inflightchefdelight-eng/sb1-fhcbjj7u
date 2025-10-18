import { useState } from "react";
import { MapPin, Clock, Users as UsersIcon, Award, Flame as FlameIcon, Calendar, X } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";

type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type Status = "En couple" | "Célibataire" | "";
type Gender = "Homme" | "Femme" | "Non binaire";
type SessionStatus = "ouverte" | "fermée" | "terminée" | "annulée";

const ALL_SPORTS: SportKey[] = ["Padel", "Tennis", "Badminton", "Pickleball", "Course à pied", "Musculation", "Yoga", "Pilate", "CrossFit", "Squash"];
const LEVELS: Level[] = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];
const CLUBS = ["RM Club Forback", "RM Club Tamarin", "Tennis Club Labourdonnais", "CrossFit Nord", "Isla padel", "Ennoia", "Zen Yoga Studio", "Fit Lab Gym", "Squash Arena"];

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
  boostedBy: string[];
}

type FilterType = "all" | "mine" | "network" | "public" | "coached";

interface SessionsPageProps {
  currentUser: UserProfile;
  sessions: Session[];
  users: UserProfile[];
  friends: Set<string>;
  onJoinSession: (sessionId: string) => void;
  onBoostSession: (sessionId: string) => void;
  onCloseSession: (sessionId: string) => void;
  onCreateSession: (session: Partial<Session>) => void;
}

export function SessionsPageComplete({
  currentUser,
  sessions,
  users,
  friends,
  onJoinSession,
  onBoostSession,
  onCloseSession,
  onCreateSession,
}: SessionsPageProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newSession, setNewSession] = useState<Partial<Session>>({
    sport: "Padel",
    title: "",
    description: "",
    date: "",
    time: "",
    location: currentUser.location,
    club: currentUser.club,
    maxParticipants: 4,
    level: "Intermédiaire",
    isPublic: true,
    isCoached: false,
  });

  const mySessions = sessions.filter((s) => s.participants.includes(currentUser.id));
  const networkSessions = sessions.filter((s) => friends.has(s.creatorId));
  const publicSessions = sessions.filter((s) => s.isPublic);
  const coachedSessions = sessions.filter((s) => s.isCoached);

  let displaySessions = sessions;
  if (filter === "mine") displaySessions = mySessions;
  if (filter === "network") displaySessions = networkSessions;
  if (filter === "public") displaySessions = publicSessions;
  if (filter === "coached") displaySessions = coachedSessions;

  const handleCreateSession = () => {
    if (!newSession.title || !newSession.date || !newSession.time) {
      alert("Veuillez remplir au minimum le titre, la date et l'heure");
      return;
    }

    onCreateSession({
      ...newSession,
      creatorId: currentUser.id,
      participants: [currentUser.id],
      status: "ouverte",
      boostedBy: [],
    });

    setShowCreateModal(false);
    setNewSession({
      sport: "Padel",
      title: "",
      description: "",
      date: "",
      time: "",
      location: currentUser.location,
      club: currentUser.club,
      maxParticipants: 4,
      level: "Intermédiaire",
      isPublic: true,
      isCoached: false,
    });
  };

  return (
    <div className={`h-full ${BRAND_COLORS.primary.gradient} overflow-hidden flex flex-col`}>
      <div className="flex items-center justify-between p-4 flex-shrink-0">
        <h1 className="text-3xl font-black text-white">Sessions</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-6 py-3 bg-black text-white rounded-full font-bold hover:scale-105 transition-transform shadow-xl"
        >
          Créer une session
        </button>
      </div>

      <div className="px-4 pb-4 flex gap-2 overflow-x-auto flex-shrink-0">
        {[
          { id: "all", label: "Toutes" },
          { id: "mine", label: "Mes sessions" },
          { id: "network", label: "Réseau" },
          { id: "public", label: "Publiques" },
          { id: "coached", label: "Coachées" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as FilterType)}
            className={`px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
              filter === f.id
                ? "bg-black text-white shadow-lg scale-105"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
        {displaySessions.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
              <Calendar className="w-10 h-10 text-white" />
            </div>
            <p className="text-white text-lg font-semibold">Aucune session disponible</p>
            <p className="text-white/70 text-sm mt-1">Crée la première !</p>
          </div>
        )}

        {displaySessions.map((session) => {
          const isFull = session.participants.length >= session.maxParticipants;
          const isParticipant = session.participants.includes(currentUser.id);
          const isCreator = session.creatorId === currentUser.id;
          const isBoosted = session.boostedBy.length > 0;

          return (
            <div
              key={session.id}
              className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-black mb-1">{session.title}</h3>
                    <div className="text-sm text-gray-600">
                      {session.sport} · Niveau {session.level}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        session.status === "ouverte"
                          ? "bg-green-100 text-green-700"
                          : session.status === "fermée"
                          ? "bg-gray-100 text-gray-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {session.status}
                    </span>
                    {session.isCoached && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Coach
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-700">{session.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-pink-500" />
                    <span className="font-medium">{session.location}</span>
                    <span className="text-gray-500">· {session.club}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-pink-500" />
                    <span className="font-medium">{session.date}</span>
                    <span className="text-gray-500">à {session.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <UsersIcon className="w-4 h-4 text-pink-500" />
                  <span className="font-bold">
                    {session.participants.length}/{session.maxParticipants} participants
                  </span>
                </div>

                {isBoosted && (
                  <div className="flex items-center gap-1 text-xs text-orange-600 font-semibold">
                    <FlameIcon className="w-4 h-4" />
                    Boosté par {session.boostedBy.length} personne{session.boostedBy.length > 1 ? "s" : ""}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {isCreator && (
                    <>
                      <button className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                        Inscrit
                      </button>
                      {session.status === "ouverte" && (
                        <button
                          onClick={() => onCloseSession(session.id)}
                          className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          Fermer
                        </button>
                      )}
                    </>
                  )}

                  {!isCreator && isParticipant && (
                    <div className="flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold text-center">
                      ✓ Tu participes
                    </div>
                  )}

                  {!isCreator && !isParticipant && session.status === "ouverte" && !isFull && (
                    <>
                      <button
                        onClick={() => onJoinSession(session.id)}
                        className="flex-1 px-4 py-2 bg-black text-white rounded-full text-sm font-bold hover:scale-105 transition-transform shadow-lg"
                      >
                        Rejoindre
                      </button>
                      <button
                        onClick={() => onBoostSession(session.id)}
                        className="px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Booster
                      </button>
                    </>
                  )}

                  {!isCreator && !isParticipant && (isFull || session.status !== "ouverte") && (
                    <div className="flex-1 px-4 py-2 bg-gray-100 text-gray-500 rounded-full text-sm font-bold text-center">
                      {isFull ? "Complet" : "Fermée"}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-2xl font-black">Créer une session</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Sport</label>
                <select
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.sport}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, sport: e.target.value as SportKey }))
                  }
                >
                  {ALL_SPORTS.map((sp) => (
                    <option key={sp}>{sp}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Titre</label>
                <input
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.title}
                  onChange={(e) => setNewSession((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex: Double mixte inter"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Description</label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none resize-none"
                  value={newSession.description}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Cherche 2 joueurs niveau inter"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Date</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                    value={newSession.date}
                    onChange={(e) => setNewSession((prev) => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Heure</label>
                  <input
                    type="time"
                    className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                    value={newSession.time}
                    onChange={(e) => setNewSession((prev) => ({ ...prev, time: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Niveau requis</label>
                <select
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.level}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, level: e.target.value as Level }))
                  }
                >
                  {LEVELS.map((lv) => (
                    <option key={lv}>{lv}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">
                  Max participants
                </label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.maxParticipants}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, maxParticipants: Number(e.target.value) }))
                  }
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Lieu</label>
                <input
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.location}
                  onChange={(e) => setNewSession((prev) => ({ ...prev, location: e.target.value }))}
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Club</label>
                <select
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
                  value={newSession.club}
                  onChange={(e) => setNewSession((prev) => ({ ...prev, club: e.target.value }))}
                >
                  {CLUBS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newSession.isPublic}
                  onChange={(e) =>
                    setNewSession((prev) => ({ ...prev, isPublic: e.target.checked }))
                  }
                  className="w-5 h-5 rounded border-2 border-gray-300"
                />
                <span className="text-sm font-semibold text-gray-700">Session publique</span>
              </label>
            </div>

            <div className="p-6 border-t flex gap-3">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-3 rounded-2xl border-2 border-gray-300 font-bold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleCreateSession}
                className={`flex-1 px-4 py-3 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white font-bold shadow-xl hover:shadow-2xl transition-all`}
              >
                Créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
