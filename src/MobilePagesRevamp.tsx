import React, { useState } from "react";
import { Camera, Plus, Send, Users as UsersIcon, MapPin, Clock, Trophy, Star, X, Award, Building2, ExternalLink, Zap, TrendingUp, Heart, CheckCircle, Target, Flame as FlameIcon, Home as HomeIcon, Calendar, MessageCircle, User, Edit, Settings, LogOut, ArrowLeft } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";

type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type Status = "single" | "en couple" | "open";
type Gender = "Homme" | "Femme" | "Autre";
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

const FindMeContainer = ({ children }: { children: React.ReactNode }) => (
  <div className={`h-full ${BRAND_COLORS.primary.gradient} overflow-y-auto`}>
    {children}
  </div>
);

const FindMeCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-3xl shadow-2xl overflow-hidden ${className}`}>
    {children}
  </div>
);

export function SessionsPageRevamp({
  currentUser,
  sessions,
  users,
  onJoinSession,
  onBoostSession,
}: {
  currentUser: UserProfile;
  sessions: Session[];
  users: UserProfile[];
  onJoinSession: (sessionId: string) => void;
  onBoostSession: (sessionId: string) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  if (!sessions || sessions.length === 0) {
    return (
      <FindMeContainer>
        <div className="flex items-center justify-center h-full">
          <div className="text-white text-2xl">Chargement...</div>
        </div>
      </FindMeContainer>
    );
  }

  const openSessions = sessions.filter((s) => s.status === "ouverte");
  const currentSession = openSessions[currentIndex];

  const handleSwipe = (direction: "left" | "right") => {
    if (!currentSession) return;

    if (direction === "right") {
      onJoinSession(currentSession.id);
    }
    setCurrentIndex((prev) => prev + 1);
  };

  if (!currentSession) {
    return (
      <FindMeContainer>
        <div className="flex items-center justify-between p-4">
          <button className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-white font-bold text-xl flex items-center gap-2">
            <FlameIcon className="w-6 h-6" />
            Sessions
          </h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>

        <div className="flex items-center justify-center h-[calc(100%-100px)]">
          <div className="text-center text-white px-8">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Plus de sessions !</h2>
            <p className="text-white/80">Tu as tout vu pour aujourd'hui</p>
          </div>
        </div>
      </FindMeContainer>
    );
  }

  const creator = users.find((u) => u.id === currentSession.creatorId);

  return (
    <FindMeContainer>
      <div className="flex items-center justify-between p-4">
        <button className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-white font-bold text-xl flex items-center gap-2">
          <FlameIcon className="w-6 h-6" />
          Sessions
        </h1>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>

      <div className="flex items-center justify-center px-4 py-8">
        <FindMeCard className="w-full max-w-sm">
          <div className="relative h-96 overflow-hidden">
            <div className={`absolute inset-0 ${BRAND_COLORS.primary.gradient} opacity-50`} />
            <div className="relative h-full flex items-center justify-center text-white">
              <div className="text-center">
                <div className="text-6xl mb-4">🎾</div>
                <h2 className="text-4xl font-black">{currentSession.sport}</h2>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
              <h3 className="text-2xl font-bold mb-1">{currentSession.title}</h3>
              <p className="text-sm opacity-90">{creator?.pseudo} · {currentSession.location}</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-700">{currentSession.description}</p>

            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-pink-500" />
                <span className="font-semibold">{currentSession.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-pink-500" />
                <span className="font-semibold">{currentSession.time}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className={`flex-1 text-center py-3 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-bold`}>
                {currentSession.level}
              </div>
              <div className="text-center py-3 px-4 rounded-full bg-gray-100 font-bold text-gray-700">
                {currentSession.participants.length}/{currentSession.maxParticipants}
              </div>
            </div>
          </div>
        </FindMeCard>
      </div>

      <div className="fixed bottom-20 left-0 right-0 flex items-center justify-center gap-6 px-8">
        <button
          onClick={() => handleSwipe("left")}
          className="w-16 h-16 bg-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
        >
          <X className="w-8 h-8 text-gray-400" />
        </button>

        <button
          onClick={() => onBoostSession(currentSession.id)}
          className={`w-14 h-14 ${BRAND_COLORS.primary.gradient} rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform`}
        >
          <Star className="w-7 h-7 text-white fill-white" />
        </button>

        <button
          onClick={() => handleSwipe("right")}
          className={`w-16 h-16 ${BRAND_COLORS.primary.gradient} rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform`}
        >
          <Heart className="w-8 h-8 text-white fill-white" />
        </button>
      </div>

      <div className="fixed bottom-28 left-0 right-0 text-center pointer-events-none">
        <span className="text-white text-sm font-medium px-4 py-2 bg-black/20 rounded-full backdrop-blur-sm inline-block">
          {currentIndex + 1} / {openSessions.length}
        </span>
      </div>
    </FindMeContainer>
  );
}

export function MessagesPageRevamp({
  currentUser,
  users,
  messages,
  friends,
  onSendMessage,
  selectedChatId,
  onSelectChat,
}: {
  currentUser: UserProfile;
  users: UserProfile[];
  messages: ChatMessage[];
  friends: Set<string>;
  onSendMessage: (toUserId: string, text: string) => void;
  selectedChatId: string | null;
  onSelectChat: (userId: string | null) => void;
}) {
  const [messageText, setMessageText] = useState("");

  if (!users || users.length === 0) {
    return (
      <FindMeContainer>
        <div className="flex items-center justify-center h-full">
          <div className="text-white text-2xl">Chargement...</div>
        </div>
      </FindMeContainer>
    );
  }

  const friendsList = users.filter((u) => friends.has(u.id));

  if (selectedChatId) {
    const chatUser = users.find((u) => u.id === selectedChatId);
    const conversation = messages.filter(
      (m) =>
        (m.fromUserId === currentUser.id && m.toUserId === selectedChatId) ||
        (m.fromUserId === selectedChatId && m.toUserId === currentUser.id)
    );

    return (
      <FindMeContainer>
        <div className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-sm">
          <button onClick={() => onSelectChat(null)} className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          {chatUser?.avatarUrl ? (
            <img src={chatUser.avatarUrl} className="w-12 h-12 rounded-full object-cover" alt="" />
          ) : (
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-pink-500 font-bold text-xl">
              {chatUser?.pseudo[0]}
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-white font-bold text-lg">{chatUser?.pseudo}</h2>
            <p className="text-white/70 text-sm">{chatUser?.location}</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: 'calc(100% - 160px)' }}>
          {conversation.map((msg, i) => {
            const isMe = msg.fromUserId === currentUser.id;
            return (
              <div key={i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-3xl ${
                    isMe
                      ? `${BRAND_COLORS.primary.gradient} text-white`
                      : "bg-white text-gray-800"
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <span className={`text-xs mt-1 block ${isMe ? "text-white/70" : "text-gray-500"}`}>
                    {new Date(msg.ts).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 bg-white/10 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Message..."
              className="flex-1 px-4 py-3 rounded-full bg-white outline-none"
            />
            <button
              onClick={() => {
                if (messageText.trim()) {
                  onSendMessage(selectedChatId, messageText);
                  setMessageText("");
                }
              }}
              className={`w-12 h-12 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center shadow-lg`}
            >
              <Send className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </FindMeContainer>
    );
  }

  return (
    <FindMeContainer>
      <div className="p-4">
        <h1 className="text-white font-black text-3xl mb-6">Messages</h1>

        <div className="space-y-3 pb-4">
          {friendsList.map((friend) => {
            const lastMsg = messages
              .filter(
                (m) =>
                  (m.fromUserId === currentUser.id && m.toUserId === friend.id) ||
                  (m.fromUserId === friend.id && m.toUserId === currentUser.id)
              )
              .sort((a, b) => b.ts - a.ts)[0];

            return (
              <button
                key={friend.id}
                onClick={() => onSelectChat(friend.id)}
                className="w-full"
              >
                <FindMeCard className="p-4">
                  <div className="flex items-center gap-4">
                    {friend.avatarUrl ? (
                      <img src={friend.avatarUrl} className="w-16 h-16 rounded-full object-cover" alt="" />
                    ) : (
                      <div className={`w-16 h-16 rounded-full ${BRAND_COLORS.primary.gradient} flex items-center justify-center text-white font-bold text-2xl`}>
                        {friend.pseudo[0]}
                      </div>
                    )}
                    <div className="flex-1 text-left min-w-0">
                      <h3 className="font-bold text-lg">{friend.pseudo}</h3>
                      {lastMsg && (
                        <p className="text-sm text-gray-600 truncate">{lastMsg.text}</p>
                      )}
                    </div>
                    {lastMsg && (
                      <div className="text-xs text-gray-500">
                        {new Date(lastMsg.ts).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    )}
                  </div>
                </FindMeCard>
              </button>
            );
          })}

          {friendsList.length === 0 && (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-white/50 mx-auto mb-4" />
              <p className="text-white text-lg">Aucun message</p>
              <p className="text-white/70 text-sm">Connecte-toi avec des sportifs !</p>
            </div>
          )}
        </div>
      </div>
    </FindMeContainer>
  );
}

export function ProfilePageRevamp({
  currentUser,
  onLogout,
  onEditProfile,
}: {
  currentUser: UserProfile;
  onLogout: () => void;
  onEditProfile: () => void;
}) {
  return (
    <FindMeContainer>
      <div className="flex items-center justify-between p-4">
        <h1 className="text-white font-black text-3xl">Profil</h1>
        <button
          onClick={onLogout}
          className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 space-y-4 pb-4">
        <FindMeCard className="overflow-hidden">
          <div className="relative h-64">
            {currentUser.avatarUrl ? (
              <img src={currentUser.avatarUrl} className="w-full h-full object-cover" alt="" />
            ) : (
              <div className={`w-full h-full ${BRAND_COLORS.primary.gradient} flex items-center justify-center text-white text-6xl font-black`}>
                {currentUser.pseudo[0]}
              </div>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
              <h2 className="text-3xl font-black">{currentUser.pseudo}, {currentUser.age}</h2>
              <p className="text-sm opacity-90">{currentUser.location} · {currentUser.club}</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-700">{currentUser.bio}</p>

            <div className="flex flex-wrap gap-2">
              {currentUser.sports.map((s, i) => (
                <span
                  key={i}
                  className={`px-4 py-2 rounded-full ${BRAND_COLORS.primary.gradient} text-white font-bold text-sm`}
                >
                  {s.sport} · {s.level}
                </span>
              ))}
            </div>

            <button
              onClick={onEditProfile}
              className="w-full py-3 bg-black text-white rounded-full font-bold hover:scale-105 transition-transform"
            >
              Modifier le profil
            </button>
          </div>
        </FindMeCard>

        <div className="grid grid-cols-3 gap-3">
          <FindMeCard className="p-4 text-center">
            <div className={`w-12 h-12 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center mx-auto mb-2`}>
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black">24</div>
            <div className="text-xs text-gray-600">Sessions</div>
          </FindMeCard>

          <FindMeCard className="p-4 text-center">
            <div className={`w-12 h-12 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center mx-auto mb-2`}>
              <UsersIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black">48</div>
            <div className="text-xs text-gray-600">Amis</div>
          </FindMeCard>

          <FindMeCard className="p-4 text-center">
            <div className={`w-12 h-12 ${BRAND_COLORS.primary.gradient} rounded-full flex items-center justify-center mx-auto mb-2`}>
              <FlameIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-2xl font-black">156</div>
            <div className="text-xs text-gray-600">Matches</div>
          </FindMeCard>
        </div>
      </div>
    </FindMeContainer>
  );
}

export function FeedPageRevamp({
  currentUser,
  feedPosts,
  users,
  sessions,
}: {
  currentUser: UserProfile;
  feedPosts: FeedPost[];
  users: UserProfile[];
  sessions: Session[];
}) {
  return (
    <FindMeContainer>
      <div className="p-4">
        <h1 className="text-white font-black text-3xl mb-6">Feed</h1>

        <div className="space-y-4 pb-4">
          {feedPosts.map((p) => {
            const author = users.find((u) => u.id === p.userId);
            const session = p.sessionId ? sessions.find((s) => s.id === p.sessionId) : null;

            return (
              <FindMeCard key={p.id}>
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    {author?.avatarUrl ? (
                      <img src={author.avatarUrl} className="w-12 h-12 rounded-full object-cover" alt="" />
                    ) : (
                      <div className={`w-12 h-12 rounded-full ${BRAND_COLORS.primary.gradient} flex items-center justify-center text-white font-bold`}>
                        {author?.pseudo[0]}
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-bold">{author?.pseudo}</h3>
                      <p className="text-xs text-gray-500">
                        {new Date(p.ts).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                  </div>

                  {p.image && (
                    <img src={p.image} className="w-full max-h-80 object-cover rounded-2xl mb-3" alt="" />
                  )}

                  <p className="text-gray-800 mb-3">{p.text}</p>

                  {session && (
                    <div className={`p-4 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white`}>
                      <div className="font-bold">{session.title}</div>
                      <div className="text-sm opacity-90 mt-1">
                        {session.sport} · {session.date} à {session.time}
                      </div>
                    </div>
                  )}
                </div>
              </FindMeCard>
            );
          })}

          {feedPosts.length === 0 && (
            <div className="text-center py-12">
              <HomeIcon className="w-16 h-16 text-white/50 mx-auto mb-4" />
              <p className="text-white text-lg">Pas encore de posts</p>
              <p className="text-white/70 text-sm">Sois le premier à partager !</p>
            </div>
          )}
        </div>
      </div>
    </FindMeContainer>
  );
}
