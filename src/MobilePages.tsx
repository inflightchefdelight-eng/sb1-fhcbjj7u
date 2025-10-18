import React, { useState } from "react";
import { Camera, Plus, Send, Users as UsersIcon, MapPin, Clock, Trophy, Star, X, Award, Building2, ExternalLink, Zap, TrendingUp, Heart, CheckCircle, Target, Flame as FlameIcon } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";
import {
  MobileContainer,
  MobileHeader,
  MobileCard,
  MobileButton,
  MobileSection,
  MobileBadge,
  MobileInput,
  MobileSelect,
} from "./MobileComponents";

type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type Gender = "Homme" | "Femme" | "Non binaire";
type Status = "En couple" | "Célibataire" | "";
type SessionStatus = "ouverte" | "fermée" | "terminée" | "annulée";

interface UserProfile {
  id: string;
  pseudo: string;
  avatarUrl?: string;
  bio: string;
  status: Status;
  gender: Gender;
  age: number;
  sports: { sport: SportKey; level: Level }[];
  location: string;
  club: string;
}

interface FeedPost {
  id: string;
  userId: string;
  text: string;
  image?: string;
  ts: number;
  sessionId?: string;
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

interface ChatMessage {
  fromUserId: string;
  toUserId: string;
  text: string;
  ts: number;
}

interface CoachProfile {
  id: string;
  name: string;
  avatarUrl: string;
  sports: SportKey[];
  age: number;
  bio: string;
  ratePerHour: number;
  club: string;
  location: string;
}

interface ClubProfile {
  id: string;
  name: string;
  imageUrl: string;
  location: string;
  infrastructures: string[];
  siteUrl?: string;
}

export function MobileFeedPage({
  currentUser,
  feedPosts,
  users,
  sessions,
  onPublish,
}: {
  currentUser: UserProfile;
  feedPosts: FeedPost[];
  users: UserProfile[];
  sessions: Session[];
  onPublish: (text: string, image?: string) => void;
}) {
  const [text, setText] = useState("");
  const [img, setImg] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  return (
    <MobileContainer>
      <MobileHeader title="Feed" />

      <div className="p-4 space-y-4">
        <MobileButton
          onClick={() => setShowCreate(!showCreate)}
          variant="secondary"
          icon={Plus}
        >
          Créer un post
        </MobileButton>

        {showCreate && (
          <MobileCard className="p-4 space-y-3">
            <textarea
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none resize-none"
              rows={3}
              placeholder="Quoi de neuf ?"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <input
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none"
              placeholder="URL image (optionnel)"
              value={img}
              onChange={(e) => setImg(e.target.value)}
            />
            <MobileButton
              onClick={() => {
                if (text.trim()) {
                  onPublish(text.trim(), img || undefined);
                  setText("");
                  setImg("");
                  setShowCreate(false);
                }
              }}
              icon={Send}
            >
              Publier
            </MobileButton>
          </MobileCard>
        )}

        {[...feedPosts]
          .sort((a, b) => b.ts - a.ts)
          .map((p) => {
            const author = users.find((u) => u.id === p.userId);
            const session = p.sessionId ? sessions.find((s) => s.id === p.sessionId) : undefined;
            return (
              <MobileCard key={p.id}>
                <div className="p-4 flex items-center gap-3">
                  {author?.avatarUrl ? (
                    <img
                      src={author.avatarUrl}
                      className="w-12 h-12 rounded-full object-cover"
                      alt="author"
                    />
                  ) : (
                    <div className={`w-12 h-12 rounded-full ${BRAND_COLORS.primary.gradient} grid place-items-center text-white font-bold`}>
                      {author?.pseudo?.[0]}
                    </div>
                  )}
                  <div>
                    <div className="font-bold">{author?.pseudo}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(p.ts).toLocaleString("fr-FR", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
                {p.image && (
                  <img src={p.image} className="w-full max-h-96 object-cover" alt="post" />
                )}
                <div className="p-4">
                  <p className="text-gray-800">{p.text}</p>
                  {session && (
                    <div className="mt-3 p-3 bg-gradient-to-r from-pink-50 to-blue-50 rounded-2xl border border-pink-200">
                      <div className="font-semibold text-sm">{session.title}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        {session.sport} · {session.date} à {session.time}
                      </div>
                    </div>
                  )}
                </div>
              </MobileCard>
            );
          })}
      </div>
    </MobileContainer>
  );
}

export function MobileSessionsPage({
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);
  const [showStats, setShowStats] = useState(false);

  const openSessions = sessions.filter((s) => s.status === "ouverte" && !s.participants.includes(currentUser.id));
  const mySessions = sessions.filter((s) => s.participants.includes(currentUser.id));

  const totalSessions = mySessions.length;
  const currentSession = openSessions[currentIndex];

  const handleSwipe = (direction: "left" | "right") => {
    if (!currentSession) return;

    setSwipeDirection(direction);

    setTimeout(() => {
      if (direction === "right") {
        onJoinSession(currentSession.id);
      }
      setCurrentIndex((prev) => prev + 1);
      setSwipeDirection(null);
    }, 300);
  };

  const handleBoost = () => {
    if (currentSession) {
      onBoostSession(currentSession.id);
    }
  };

  if (!currentSession) {
    return (
      <MobileContainer>
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3 text-white font-bold text-xl">
            <FlameIcon className="w-7 h-7" />
            Sessions
          </div>
          <button
            onClick={() => setShowStats(!showStats)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
          >
            <Trophy className="w-6 h-6 text-pink-500" />
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">C'est tout pour aujourd'hui !</h3>
            <p className="text-white/80 mb-6">Tu as vu toutes les sessions disponibles</p>
            <button
              onClick={() => setCurrentIndex(0)}
              className="px-6 py-3 bg-white text-pink-500 rounded-full font-bold shadow-xl hover:scale-105 transition-transform"
            >
              Revoir les sessions
            </button>
          </div>
        </div>
      </MobileContainer>
    );
  }

  const creator = users.find((u) => u.id === currentSession.creatorId);
  const isFull = currentSession.participants.length >= currentSession.maxParticipants;
  const fillPercentage = (currentSession.participants.length / currentSession.maxParticipants) * 100;
  const isHot = currentSession.boostedBy.length > 3;

  return (
    <MobileContainer>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3 text-white font-bold text-xl">
          <FlameIcon className="w-7 h-7" />
          Sessions
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowStats(!showStats)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform relative"
          >
            <Trophy className="w-6 h-6 text-pink-500" />
            {totalSessions > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {totalSessions}
              </span>
            )}
          </button>
        </div>
      </div>

      {showStats && (
        <div className="mx-4 mb-4 bg-white rounded-3xl shadow-2xl p-6 space-y-4 animate-slideDown">
          <h3 className="font-bold text-xl text-center">Tes Stats</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-2 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center`}>
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="text-2xl font-bold">{totalSessions}</div>
              <div className="text-xs text-gray-600">Sessions</div>
            </div>
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-2 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center`}>
                <Target className="w-8 h-8 text-white" />
              </div>
              <div className="text-2xl font-bold">{openSessions.length}</div>
              <div className="text-xs text-gray-600">Disponibles</div>
            </div>
            <div className="text-center">
              <div className={`w-16 h-16 mx-auto mb-2 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center`}>
                <Zap className="w-8 h-8 text-white" />
              </div>
              <div className="text-2xl font-bold">{mySessions.filter(s => s.status === "terminée").length}</div>
              <div className="text-xs text-gray-600">Terminées</div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center p-4 relative">
        <div
          className={`relative w-full max-w-sm transition-all duration-300 ${
            swipeDirection === "right" ? "translate-x-full opacity-0 rotate-12" :
            swipeDirection === "left" ? "-translate-x-full opacity-0 -rotate-12" : ""
          }`}
        >
          {isHot && (
            <div className="absolute -top-3 -right-3 z-10 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-1 animate-pulse">
              <FlameIcon className="w-4 h-4" />
              <span className="text-xs font-bold">HOT</span>
            </div>
          )}

          <MobileCard className="overflow-hidden shadow-2xl">
            <div className="relative h-64 bg-gradient-to-br from-pink-100 to-blue-100 flex items-center justify-center">
              <div className="text-center">
                <div className={`w-24 h-24 mx-auto mb-4 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center shadow-xl`}>
                  <span className="text-4xl">🎾</span>
                </div>
                <h2 className="text-3xl font-black px-4">{currentSession.sport}</h2>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-2xl font-bold mb-1">{currentSession.title}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {creator?.avatarUrl ? (
                    <img src={creator.avatarUrl} className="w-6 h-6 rounded-full object-cover" alt="" />
                  ) : (
                    <div className={`w-6 h-6 rounded-full ${BRAND_COLORS.primary.gradient} flex items-center justify-center text-white text-xs font-bold`}>
                      {creator?.pseudo[0]}
                    </div>
                  )}
                  <span className="font-medium">{creator?.pseudo}</span>
                </div>
              </div>

              {currentSession.description && (
                <p className="text-gray-700 text-sm">{currentSession.description}</p>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-pink-500" />
                  <span className="font-semibold">{currentSession.date}</span>
                  <span className="text-gray-600">à {currentSession.time}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-pink-500" />
                  <span className="text-gray-700">{currentSession.location}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">Places</span>
                  <span className="text-gray-600">
                    {currentSession.participants.length}/{currentSession.maxParticipants}
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${BRAND_COLORS.primary.gradient} transition-all duration-300`}
                    style={{ width: `${fillPercentage}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className={`flex-1 px-3 py-2 ${BRAND_COLORS.primary.gradient} text-white rounded-2xl text-center font-bold text-sm`}>
                  {currentSession.level}
                </div>
                {currentSession.isCoached && (
                  <div className="px-3 py-2 bg-yellow-500 text-white rounded-2xl text-center font-bold text-sm flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    Coach
                  </div>
                )}
              </div>
            </div>
          </MobileCard>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white text-sm font-medium">
          {currentIndex + 1} / {openSessions.length}
        </div>
      </div>

      <div className="p-6 flex items-center justify-center gap-6">
        <button
          onClick={() => handleSwipe("left")}
          className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
        >
          <X className="w-8 h-8 text-gray-400" />
        </button>

        <button
          onClick={handleBoost}
          className={`w-14 h-14 ${BRAND_COLORS.primary.gradient} rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95`}
        >
          <Zap className="w-7 h-7 text-white" />
        </button>

        <button
          onClick={() => handleSwipe("right")}
          className={`w-16 h-16 ${BRAND_COLORS.primary.gradient} rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95`}
        >
          <Heart className="w-8 h-8 text-white" />
        </button>
      </div>
    </MobileContainer>
  );
}

export function MobileFriendsPage({
  currentUser,
  users,
  friends,
  onRemoveFriend,
  onOpenChat,
}: {
  currentUser: UserProfile;
  users: UserProfile[];
  friends: Set<string>;
  onRemoveFriend: (userId: string) => void;
  onOpenChat: (userId: string) => void;
}) {
  const friendsList = users.filter((u) => friends.has(u.id));

  return (
    <MobileContainer>
      <MobileHeader title="Mes amis" />

      <div className="p-4 space-y-3">
        {friendsList.length === 0 && (
          <MobileCard className="p-8 text-center">
            <p className="text-gray-600">Aucun ami pour le moment</p>
            <p className="text-sm text-gray-500 mt-2">
              Utilise FindMe pour rencontrer des partenaires !
            </p>
          </MobileCard>
        )}

        {friendsList.map((u) => (
          <MobileCard key={u.id} className="p-4 flex items-center gap-3">
            {u.avatarUrl ? (
              <img
                src={u.avatarUrl}
                className="w-16 h-16 rounded-full object-cover"
                alt={u.pseudo}
              />
            ) : (
              <div className={`w-16 h-16 rounded-full ${BRAND_COLORS.primary.gradient} grid place-items-center text-white font-bold text-xl`}>
                {u.pseudo[0]}
              </div>
            )}
            <div className="flex-1">
              <div className="font-bold">{u.pseudo}</div>
              <div className="text-sm text-gray-600 line-clamp-1">{u.bio}</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {u.sports.slice(0, 2).map((s) => (
                  <span
                    key={s.sport}
                    className="text-xs px-2 py-1 bg-gray-100 rounded-full"
                  >
                    {s.sport}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => onOpenChat(u.id)}
              className={`p-3 rounded-full ${BRAND_COLORS.primary.gradient} text-white`}
            >
              <Send className="w-5 h-5" />
            </button>
          </MobileCard>
        ))}
      </div>
    </MobileContainer>
  );
}

export function MobileChatPage({
  currentUser,
  users,
  messages,
  friends,
  selectedChatId,
  onSelectChat,
  onSendMessage,
}: {
  currentUser: UserProfile;
  users: UserProfile[];
  messages: ChatMessage[];
  friends: Set<string>;
  selectedChatId: string | null;
  onSelectChat: (userId: string | null) => void;
  onSendMessage: (toUserId: string, text: string) => void;
}) {
  const [messageText, setMessageText] = useState("");

  const friendsList = users.filter((u) => friends.has(u.id));

  const conversations = friendsList.map((friend) => {
    const msgs = messages.filter(
      (m) =>
        (m.fromUserId === currentUser.id && m.toUserId === friend.id) ||
        (m.fromUserId === friend.id && m.toUserId === currentUser.id)
    );
    const lastMsg = msgs.sort((a, b) => b.ts - a.ts)[0];
    return { friend, lastMsg, unreadCount: 0 };
  });

  if (selectedChatId) {
    const friend = users.find((u) => u.id === selectedChatId);
    if (!friend) return null;

    const chatMessages = messages
      .filter(
        (m) =>
          (m.fromUserId === currentUser.id && m.toUserId === friend.id) ||
          (m.fromUserId === friend.id && m.toUserId === currentUser.id)
      )
      .sort((a, b) => a.ts - b.ts);

    return (
      <MobileContainer>
        <MobileHeader
          title={friend.pseudo}
          onBack={() => onSelectChat(null)}
          icon={undefined}
        />

        <div className="flex-1 p-4 space-y-3 overflow-y-auto" style={{ height: "calc(100vh - 180px)" }}>
          {chatMessages.map((m, i) => {
            const isMe = m.fromUserId === currentUser.id;
            return (
              <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-3xl ${
                    isMe
                      ? `${BRAND_COLORS.primary.gradient} text-white`
                      : "bg-white text-gray-800"
                  }`}
                >
                  <p>{m.text}</p>
                  <p className={`text-xs mt-1 ${isMe ? "text-white/70" : "text-gray-500"}`}>
                    {new Date(m.ts).toLocaleTimeString("fr-FR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-white/10 backdrop-blur-sm">
          <div className="flex gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter" && messageText.trim()) {
                  onSendMessage(friend.id, messageText);
                  setMessageText("");
                }
              }}
              placeholder="Ton message..."
              className="flex-1 px-4 py-3 rounded-full border-2 border-white/30 bg-white/20 text-white placeholder-white/60 outline-none focus:border-white"
            />
            <button
              onClick={() => {
                if (messageText.trim()) {
                  onSendMessage(friend.id, messageText);
                  setMessageText("");
                }
              }}
              className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg"
            >
              <Send className="w-5 h-5 text-pink-500" />
            </button>
          </div>
        </div>
      </MobileContainer>
    );
  }

  return (
    <MobileContainer>
      <MobileHeader title="Messages" />

      <div className="p-4 space-y-2">
        {conversations.length === 0 && (
          <MobileCard className="p-8 text-center">
            <p className="text-gray-600">Aucune conversation</p>
          </MobileCard>
        )}

        {conversations.map(({ friend, lastMsg }) => (
          <MobileCard
            key={friend.id}
            onClick={() => onSelectChat(friend.id)}
            className="p-4 flex items-center gap-3"
          >
            {friend.avatarUrl ? (
              <img
                src={friend.avatarUrl}
                className="w-14 h-14 rounded-full object-cover"
                alt={friend.pseudo}
              />
            ) : (
              <div className={`w-14 h-14 rounded-full ${BRAND_COLORS.primary.gradient} grid place-items-center text-white font-bold text-lg`}>
                {friend.pseudo[0]}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="font-bold">{friend.pseudo}</div>
              {lastMsg && (
                <p className="text-sm text-gray-600 truncate">{lastMsg.text}</p>
              )}
            </div>
            <div className="text-xs text-gray-500">
              {lastMsg &&
                new Date(lastMsg.ts).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
            </div>
          </MobileCard>
        ))}
      </div>
    </MobileContainer>
  );
}

export function MobileCoachPage({
  currentUser,
  coaches,
  onContactCoach,
}: {
  currentUser: UserProfile;
  coaches: CoachProfile[];
  onContactCoach: (coachId: string) => void;
}) {
  const [selectedCoach, setSelectedCoach] = useState<CoachProfile | null>(null);

  return (
    <MobileContainer>
      <MobileHeader title="Coachs" icon={Award} />

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {coaches.map((coach) => (
            <MobileCard
              key={coach.id}
              onClick={() => setSelectedCoach(coach)}
              className="overflow-hidden"
            >
              <img
                src={coach.avatarUrl}
                className="w-full h-40 object-cover"
                alt={coach.name}
              />
              <div className="p-3">
                <h3 className="font-bold text-sm truncate">{coach.name}</h3>
                <p className="text-xs text-gray-600 truncate">
                  {coach.sports.slice(0, 2).join(", ")}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                  <span className="text-xs font-semibold">{coach.ratePerHour} Rs/h</span>
                </div>
              </div>
            </MobileCard>
          ))}
        </div>
      </div>

      {selectedCoach && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end"
          onClick={() => setSelectedCoach(null)}
        >
          <div
            className="w-full bg-white rounded-t-3xl max-h-[80vh] overflow-y-auto animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selectedCoach.avatarUrl}
                className="w-full h-64 object-cover"
                alt={selectedCoach.name}
              />
              <button
                onClick={() => setSelectedCoach(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedCoach.name}</h2>
                <p className="text-gray-600">{selectedCoach.age} ans</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedCoach.sports.map((sport) => (
                  <MobileBadge key={sport} variant="gradient">
                    {sport}
                  </MobileBadge>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-gray-700">{selectedCoach.bio}</p>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                {selectedCoach.location}
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Building2 className="w-4 h-4" />
                {selectedCoach.club}
              </div>

              <div className="p-4 bg-gradient-to-r from-pink-50 to-blue-50 rounded-2xl border border-pink-200">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Tarif</span>
                  <span className="text-lg font-bold text-pink-600">
                    {selectedCoach.ratePerHour} Rs/h
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <MobileButton
                  onClick={() => setSelectedCoach(null)}
                  variant="outline"
                  className="flex-1 border-gray-300 text-gray-700"
                >
                  Fermer
                </MobileButton>
                <MobileButton
                  onClick={() => {
                    onContactCoach(selectedCoach.id);
                    setSelectedCoach(null);
                  }}
                  className="flex-1"
                  icon={Send}
                >
                  Contacter
                </MobileButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </MobileContainer>
  );
}

export function MobileClubPage({
  clubs,
}: {
  clubs: ClubProfile[];
}) {
  const [selectedClub, setSelectedClub] = useState<ClubProfile | null>(null);

  return (
    <MobileContainer>
      <MobileHeader title="Clubs" icon={Building2} />

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {clubs.map((club) => (
            <MobileCard
              key={club.id}
              onClick={() => setSelectedClub(club)}
              className="overflow-hidden"
            >
              <img
                src={club.imageUrl}
                className="w-full h-40 object-cover"
                alt={club.name}
              />
              <div className="p-3">
                <h3 className="font-bold text-sm truncate">{club.name}</h3>
                <p className="text-xs text-gray-600 truncate flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {club.location}
                </p>
              </div>
            </MobileCard>
          ))}
        </div>
      </div>

      {selectedClub && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end"
          onClick={() => setSelectedClub(null)}
        >
          <div
            className="w-full bg-white rounded-t-3xl max-h-[80vh] overflow-y-auto animate-slideUp"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={selectedClub.imageUrl}
                className="w-full h-64 object-cover"
                alt={selectedClub.name}
              />
              <button
                onClick={() => setSelectedClub(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedClub.name}</h2>
              </div>

              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-5 h-5" />
                <span>{selectedClub.location}</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-gray-900">Infrastructures</h3>
                <div className="space-y-1">
                  {selectedClub.infrastructures.map((infra, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-pink-500" />
                      {infra}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <MobileButton
                  onClick={() => setSelectedClub(null)}
                  variant="outline"
                  className="flex-1 border-gray-300 text-gray-700"
                >
                  Fermer
                </MobileButton>
                {selectedClub.siteUrl && (
                  <MobileButton
                    onClick={() => window.open(selectedClub.siteUrl, "_blank")}
                    className="flex-1"
                    icon={ExternalLink}
                  >
                    Visiter le site
                  </MobileButton>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </MobileContainer>
  );
}
