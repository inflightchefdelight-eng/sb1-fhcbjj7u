import React, { useState } from "react";
import { Plus, MapPin, Clock, Users as UsersIcon, Award, Flame as FlameIcon, Calendar } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";
import { MobileContainer, MobileCard } from "./MobileComponents";

type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type SessionStatus = "ouverte" | "fermée" | "terminée" | "annulée";

interface UserProfile {
  id: string;
  pseudo: string;
  avatarUrl?: string;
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
  status: SessionStatus;
  boostedBy: string[];
}

export function MobileSessionsPageNew({
  currentUser,
  sessions,
  users,
  onJoinSession,
  onCreateSession,
  onBoostSession,
}: {
  currentUser: UserProfile;
  sessions: Session[];
  users: UserProfile[];
  onJoinSession: (sessionId: string) => void;
  onCreateSession: (session: Partial<Session>) => void;
  onBoostSession: (sessionId: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "mine" | "network" | "public" | "coached">("all");

  const mySessions = sessions.filter((s) => s.participants.includes(currentUser.id));
  const networkSessions = sessions.filter((s) => s.creatorId !== currentUser.id && s.isPublic);
  const publicSessions = sessions.filter((s) => s.isPublic);
  const coachedSessions = sessions.filter((s) => s.isCoached);

  let displaySessions = sessions;
  if (filter === "mine") displaySessions = mySessions;
  if (filter === "network") displaySessions = networkSessions;
  if (filter === "public") displaySessions = publicSessions;
  if (filter === "coached") displaySessions = coachedSessions;

  return (
    <MobileContainer className="pb-0">
      <div className="flex items-center justify-between p-4">
        <h1 className="text-3xl font-black text-white">Sessions</h1>
        <button
          onClick={() => onCreateSession({})}
          className="px-6 py-3 bg-black text-white rounded-full font-bold hover:scale-105 transition-transform shadow-xl"
        >
          Créer une session
        </button>
      </div>

      <div className="px-4 pb-4 flex gap-2 overflow-x-auto">
        {[
          { id: "all", label: "Toutes" },
          { id: "mine", label: "Mes sessions" },
          { id: "network", label: "Réseau" },
          { id: "public", label: "Publiques" },
          { id: "coached", label: "Coachées" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id as any)}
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

      <div className="px-4 space-y-3 pb-24 overflow-y-auto">
        {displaySessions.map((s) => {
          const creator = users.find((u) => u.id === s.creatorId);
          const isFull = s.participants.length >= s.maxParticipants;
          const isParticipant = s.participants.includes(currentUser.id);
          const isCreator = s.creatorId === currentUser.id;
          const isBoosted = s.boostedBy.length > 0;

          return (
            <MobileCard key={s.id} className="overflow-hidden">
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-black mb-1">{s.title}</h3>
                    <div className="text-sm text-gray-600">
                      {s.sport} · Niveau {s.level}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      s.status === "ouverte" ? "bg-green-100 text-green-700" :
                      s.status === "fermée" ? "bg-gray-100 text-gray-700" :
                      "bg-blue-100 text-blue-700"
                    }`}>
                      {s.status}
                    </span>
                    {s.isCoached && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        Coach
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-gray-700">{s.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-pink-500" />
                    <span className="font-medium">{s.location}</span>
                    <span className="text-gray-500">· {s.club}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-pink-500" />
                    <span className="font-medium">{s.date}</span>
                    <span className="text-gray-500">à {s.time}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <UsersIcon className="w-4 h-4 text-pink-500" />
                  <span className="font-bold">{s.participants.length}/{s.maxParticipants} participants</span>
                </div>

                {isBoosted && (
                  <div className="flex items-center gap-1 text-xs text-orange-600 font-semibold">
                    <FlameIcon className="w-4 h-4" />
                    Boosté par {s.boostedBy.length} personne{s.boostedBy.length > 1 ? "s" : ""}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {isCreator && (
                    <>
                      <button className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                        Inscrit
                      </button>
                      <button className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                        Fermer
                      </button>
                    </>
                  )}

                  {!isCreator && isParticipant && (
                    <div className="flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-bold text-center">
                      ✓ Tu participes
                    </div>
                  )}

                  {!isCreator && !isParticipant && s.status === "ouverte" && !isFull && (
                    <>
                      <button
                        onClick={() => onJoinSession(s.id)}
                        className="flex-1 px-4 py-2 bg-black text-white rounded-full text-sm font-bold hover:scale-105 transition-transform shadow-lg"
                      >
                        Rejoindre
                      </button>
                      <button
                        onClick={() => onBoostSession(s.id)}
                        className="px-4 py-2 border-2 border-gray-300 rounded-full text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Booster
                      </button>
                    </>
                  )}

                  {!isCreator && !isParticipant && isFull && (
                    <div className="flex-1 px-4 py-2 bg-gray-100 text-gray-500 rounded-full text-sm font-bold text-center">
                      Complet
                    </div>
                  )}
                </div>
              </div>
            </MobileCard>
          );
        })}

        {displaySessions.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
              <Calendar className="w-10 h-10 text-white" />
            </div>
            <p className="text-white text-lg font-semibold">Aucune session disponible</p>
            <p className="text-white/70 text-sm mt-1">Crée la première !</p>
          </div>
        )}
      </div>
    </MobileContainer>
  );
}
