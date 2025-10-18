import React, { useEffect, useMemo, useState } from "react";
import FindMeTinderComplete from "./FindMeTinderComplete";
import { Dumbbell, Users, Calendar, Flame, MessageCircle, Award, Building2, User, LogOut, Eye, EyeOff, Home } from "lucide-react";
import { BRAND_COLORS, BRAND_IMAGES, BRAND_NAME } from "./BrandConfig";
import { MobileBottomNav, MobileContainer, MobileHeader, MobileCard, MobileButton, MobileSection, MobileBadge } from "./MobileComponents";
import { MobileFriendsPage, MobileCoachPage, MobileClubPage } from "./MobilePages";
import { MessagesPageRevamp, ProfilePageRevamp, FeedPageRevamp } from "./MobilePagesRevamp";
import ProfileEditPage from "./ProfileEditPage";
import { SessionsPageComplete } from "./SessionsPageComplete";

function StableInput(props: any) {
  const { value, onChange, type = "text", placeholder, id, autoComplete, className } = props;
  const ref = React.useRef<HTMLInputElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement === el) {
      const pos = el.selectionStart ?? String(value ?? "").length;
      requestAnimationFrame(() => {
        el.focus();
        try { el.setSelectionRange(pos, pos); } catch {}
      });
    }
  });
  return (
    <input
      ref={ref}
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      className={className || "px-3 py-2 rounded-xl border w-full"}
    />
  );
}

function EyeButton({ onClick, label, show }: { onClick: () => void; label: string; show: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
      tabIndex={-1}
    >
      {show ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
    </button>
  );
}

type Gender = "Homme" | "Femme" | "Non binaire";
type Status = "En couple" | "Célibataire" | "";
type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type SessionStatus = "ouverte" | "fermée" | "terminée" | "annulée";

const ALL_SPORTS: SportKey[] = ["Padel", "Tennis", "Badminton", "Pickleball", "Course à pied", "Musculation", "Yoga", "Pilate", "CrossFit", "Squash"];
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const TIME_SLOTS = ["07:00-09:00", "09:00-12:00", "12:00-14:00", "14:00-16:00", "16:00-18:00", "18:00-20:00", "20:00-22:00"];
const LEVELS: Level[] = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];
const CLUBS = ["RM Club Forback", "RM Club Tamarin", "Tennis Club Labourdonnais", "CrossFit Nord", "Isla padel", "Ennoia", "Zen Yoga Studio", "Fit Lab Gym", "Squash Arena"];

interface ProfileSport { sport: SportKey; level: Level; }
interface DayAvailability { day: string; slots: string[]; }
interface UserProfile {
  id: string; pseudo: string; password: string; avatarUrl?: string; extraPhotos: string[]; bio: string; status: Status; gender: Gender; age: number;
  sports: ProfileSport[]; availability: DayAvailability[]; location: string; radiusKm: number; club: string;
}
interface CoachProfile { id: string; name: string; avatarUrl: string; sports: SportKey[]; age: number; bio: string; ratePerHour: number; club: string; location: string; }
interface ChatMessage { fromUserId: string; toUserId: string; text: string; ts: number; sessionProposal?: string; }
interface FeedPost { id: string; userId: string; text: string; image?: string; ts: number; sessionId?: string; }
interface ClubProfile { id: string; name: string; imageUrl: string; location: string; infrastructures: string[]; siteUrl?: string; }
interface Session {
  id: string; creatorId: string; sport: SportKey; title: string; description: string; date: string; time: string; location: string; club: string;
  maxParticipants: number; participants: string[]; level: Level; isPublic: boolean; isCoached: boolean; coachId?: string; status: SessionStatus;
  result?: { score?: string; winnerId?: string; notes?: string; photo?: string; };
  boostedBy: string[];
}

const MOCK_USERS: UserProfile[] = [
  {
    id: "u1", pseudo: "WaPadel", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1549068106-b024baf5062d?w=800",
    extraPhotos: ["https://images.unsplash.com/photo-1543975200-8e313fb04f81?w=800"],
    bio: "Padel & yoga lover. Disponible le soir.", status: "Célibataire", gender: "Homme", age: 28,
    sports: [{ sport: "Padel", level: "Intermédiaire" }, { sport: "Yoga", level: "Avancé" }],
    availability: [
      { day: "Mar", slots: ["18:00-20:00"] },
      { day: "Jeu", slots: ["18:00-20:00", "20:00-22:00"] },
      { day: "Sam", slots: ["09:00-12:00", "14:00-16:00"] }
    ],
    location: "Grand Baie", radiusKm: 15, club: "RM Club Forback",
  },
  {
    id: "u2", pseudo: "MaxRunner", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1519861155730-9d0f7a4d38b6?w=800",
    extraPhotos: ["https://images.unsplash.com/photo-1546484959-f9a53db509b6?w=800"],
    bio: "Course à pied & musculation. Dispo matin.", status: "", gender: "Homme", age: 32,
    sports: [{ sport: "Course à pied", level: "Avancé" }, { sport: "Musculation", level: "Intermédiaire" }],
    availability: [
      { day: "Lun", slots: ["07:00-09:00"] },
      { day: "Mer", slots: ["07:00-09:00"] },
      { day: "Ven", slots: ["07:00-09:00"] }
    ],
    location: "Pereybère", radiusKm: 20, club: "Fit Lab Gym",
  },
  {
    id: "u3", pseudo: "ZoePadel", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800",
    extraPhotos: ["https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=800"],
    bio: "Toujours partante pour un double.", status: "Célibataire", gender: "Femme", age: 25,
    sports: [{ sport: "Padel", level: "Compétition" }, { sport: "Tennis", level: "Intermédiaire" }],
    availability: [
      { day: "Mar", slots: ["20:00-22:00"] },
      { day: "Ven", slots: ["18:00-20:00", "20:00-22:00"] },
      { day: "Dim", slots: ["09:00-12:00"] }
    ],
    location: "Grand Baie", radiusKm: 10, club: "Tennis Club Labourdonnais",
  },
  {
    id: "u4", pseudo: "TennisAce", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800",
    extraPhotos: [],
    bio: "Passionné de tennis, cherche partenaires de jeu.", status: "En couple", gender: "Homme", age: 29,
    sports: [{ sport: "Tennis", level: "Avancé" }, { sport: "Squash", level: "Intermédiaire" }],
    availability: [{ day: "Mer", slots: ["18:00-20:00"] }, { day: "Sam", slots: ["09:00-12:00"] }],
    location: "Grand Baie", radiusKm: 20, club: "Tennis Club Labourdonnais",
  },
  {
    id: "u5", pseudo: "YogaZen", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800",
    extraPhotos: [],
    bio: "Yoga et méditation tous les jours.", status: "Célibataire", gender: "Femme", age: 27,
    sports: [{ sport: "Yoga", level: "Avancé" }, { sport: "Pilate", level: "Intermédiaire" }],
    availability: [{ day: "Lun", slots: ["07:00-09:00"] }, { day: "Mer", slots: ["07:00-09:00"] }, { day: "Ven", slots: ["07:00-09:00"] }],
    location: "Pereybère", radiusKm: 15, club: "Zen Yoga Studio",
  },
  {
    id: "u6", pseudo: "CrossfitKing", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800",
    extraPhotos: [],
    bio: "CrossFit addict, toujours prêt pour un WOD.", status: "", gender: "Homme", age: 31,
    sports: [{ sport: "CrossFit", level: "Compétition" }, { sport: "Musculation", level: "Avancé" }],
    availability: [{ day: "Lun", slots: ["18:00-20:00"] }, { day: "Mer", slots: ["18:00-20:00"] }, { day: "Ven", slots: ["18:00-20:00"] }],
    location: "Grand Baie", radiusKm: 25, club: "CrossFit Nord",
  },
  {
    id: "u7", pseudo: "BadmintonPro", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800",
    extraPhotos: [],
    bio: "Champion de badminton, cherche adversaires niveau avancé.", status: "En couple", gender: "Homme", age: 26,
    sports: [{ sport: "Badminton", level: "Compétition" }, { sport: "Tennis", level: "Avancé" }],
    availability: [{ day: "Mar", slots: ["20:00-22:00"] }, { day: "Jeu", slots: ["20:00-22:00"] }],
    location: "Pereybère", radiusKm: 15, club: "RM Club Tamarin",
  },
  {
    id: "u8", pseudo: "RunnerGirl", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=800",
    extraPhotos: [],
    bio: "Running addict, marathonienne en préparation.", status: "Célibataire", gender: "Femme", age: 24,
    sports: [{ sport: "Course à pied", level: "Avancé" }, { sport: "Yoga", level: "Intermédiaire" }],
    availability: [{ day: "Lun", slots: ["07:00-09:00"] }, { day: "Mer", slots: ["07:00-09:00"] }, { day: "Sam", slots: ["07:00-09:00"] }],
    location: "Grand Baie", radiusKm: 20, club: "Fit Lab Gym",
  },
  {
    id: "u9", pseudo: "PilateQueen", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=800",
    extraPhotos: [],
    bio: "Pilate et bien-être, 5 ans de pratique.", status: "", gender: "Femme", age: 30,
    sports: [{ sport: "Pilate", level: "Avancé" }, { sport: "Yoga", level: "Avancé" }],
    availability: [{ day: "Mar", slots: ["09:00-12:00"] }, { day: "Jeu", slots: ["09:00-12:00"] }],
    location: "Pereybère", radiusKm: 15, club: "Ennoia",
  },
  {
    id: "u10", pseudo: "SquashMaster", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800",
    extraPhotos: [],
    bio: "Squash level national, cherche challenges.", status: "En couple", gender: "Homme", age: 33,
    sports: [{ sport: "Squash", level: "Compétition" }, { sport: "Tennis", level: "Avancé" }],
    availability: [{ day: "Lun", slots: ["18:00-20:00"] }, { day: "Mer", slots: ["18:00-20:00"] }],
    location: "Grand Baie", radiusKm: 30, club: "Squash Arena",
  },
  {
    id: "u11", pseudo: "FitLife", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800",
    extraPhotos: [],
    bio: "Muscu et fitness, lifestyle healthy.", status: "Célibataire", gender: "Homme", age: 27,
    sports: [{ sport: "Musculation", level: "Avancé" }, { sport: "CrossFit", level: "Intermédiaire" }],
    availability: [{ day: "Lun", slots: ["18:00-20:00"] }, { day: "Jeu", slots: ["18:00-20:00"] }],
    location: "Pereybère", radiusKm: 20, club: "Fit Lab Gym",
  },
  {
    id: "u12", pseudo: "PadelDuo", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1504593811423-6dd665756598?w=800",
    extraPhotos: [],
    bio: "Duo padel cherche autres duo pour matchs.", status: "En couple", gender: "Femme", age: 26,
    sports: [{ sport: "Padel", level: "Avancé" }, { sport: "Tennis", level: "Intermédiaire" }],
    availability: [{ day: "Sam", slots: ["14:00-16:00", "16:00-18:00"] }, { day: "Dim", slots: ["14:00-16:00"] }],
    location: "Grand Baie", radiusKm: 15, club: "RM Club Forback",
  },
  {
    id: "u13", pseudo: "TennisFan", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1542206395-9feb3edaa68d?w=800",
    extraPhotos: [],
    bio: "Fan de tennis depuis toujours, niveau inter.", status: "Célibataire", gender: "Femme", age: 23,
    sports: [{ sport: "Tennis", level: "Intermédiaire" }, { sport: "Badminton", level: "Débutant" }],
    availability: [{ day: "Mar", slots: ["18:00-20:00"] }, { day: "Jeu", slots: ["18:00-20:00"] }],
    location: "Grand Baie", radiusKm: 15, club: "Tennis Club Labourdonnais",
  },
  {
    id: "u14", pseudo: "PickleballKid", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=800",
    extraPhotos: [],
    bio: "Nouveau sport, nouveau défi : pickleball !", status: "", gender: "Homme", age: 22,
    sports: [{ sport: "Pickleball", level: "Débutant" }, { sport: "Tennis", level: "Intermédiaire" }],
    availability: [{ day: "Sam", slots: ["09:00-12:00"] }, { day: "Dim", slots: ["09:00-12:00"] }],
    location: "Pereybère", radiusKm: 20, club: "RM Club Tamarin",
  },
  {
    id: "u15", pseudo: "SportyGal", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800",
    extraPhotos: [],
    bio: "Multi-sport, toujours active.", status: "Célibataire", gender: "Femme", age: 28,
    sports: [{ sport: "Course à pied", level: "Intermédiaire" }, { sport: "Yoga", level: "Intermédiaire" }, { sport: "Padel", level: "Débutant" }],
    availability: [{ day: "Mer", slots: ["07:00-09:00", "18:00-20:00"] }],
    location: "Grand Baie", radiusKm: 20, club: "Fit Lab Gym",
  },
  {
    id: "u16", pseudo: "WellnessCoach", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=800",
    extraPhotos: [],
    bio: "Coach bien-être, yoga et pilate.", status: "", gender: "Femme", age: 35,
    sports: [{ sport: "Yoga", level: "Compétition" }, { sport: "Pilate", level: "Compétition" }],
    availability: [{ day: "Lun", slots: ["09:00-12:00"] }, { day: "Mer", slots: ["09:00-12:00"] }, { day: "Ven", slots: ["09:00-12:00"] }],
    location: "Pereybère", radiusKm: 25, club: "Zen Yoga Studio",
  },
  {
    id: "u17", pseudo: "SpeedRunner", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=800",
    extraPhotos: [],
    bio: "Sprinter amateur, entraînements intensifs.", status: "En couple", gender: "Homme", age: 24,
    sports: [{ sport: "Course à pied", level: "Compétition" }, { sport: "Musculation", level: "Avancé" }],
    availability: [{ day: "Mar", slots: ["07:00-09:00"] }, { day: "Jeu", slots: ["07:00-09:00"] }, { day: "Sam", slots: ["07:00-09:00"] }],
    location: "Grand Baie", radiusKm: 30, club: "Fit Lab Gym",
  },
  {
    id: "u18", pseudo: "PadelNewbie", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800",
    extraPhotos: [],
    bio: "Débutante padel, cherche partenaire patient.", status: "Célibataire", gender: "Femme", age: 21,
    sports: [{ sport: "Padel", level: "Débutant" }, { sport: "Tennis", level: "Débutant" }],
    availability: [{ day: "Sam", slots: ["14:00-16:00"] }, { day: "Dim", slots: ["14:00-16:00"] }],
    location: "Grand Baie", radiusKm: 10, club: "RM Club Forback",
  },
  {
    id: "u19", pseudo: "GymBro", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=800",
    extraPhotos: [],
    bio: "Muscu 6x/semaine, bodybuilding lifestyle.", status: "", gender: "Homme", age: 30,
    sports: [{ sport: "Musculation", level: "Compétition" }, { sport: "CrossFit", level: "Avancé" }],
    availability: [{ day: "Lun", slots: ["18:00-20:00"] }, { day: "Mar", slots: ["18:00-20:00"] }, { day: "Mer", slots: ["18:00-20:00"] }],
    location: "Pereybère", radiusKm: 15, club: "Fit Lab Gym",
  },
  {
    id: "u20", pseudo: "ActiveMom", password: "demo",
    avatarUrl: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800",
    extraPhotos: [],
    bio: "Maman active, yoga et running pour décompresser.", status: "En couple", gender: "Femme", age: 34,
    sports: [{ sport: "Yoga", level: "Intermédiaire" }, { sport: "Course à pied", level: "Intermédiaire" }],
    availability: [{ day: "Lun", slots: ["09:00-12:00"] }, { day: "Mer", slots: ["09:00-12:00"] }],
    location: "Grand Baie", radiusKm: 15, club: "Zen Yoga Studio",
  },
];

const MOCK_COACHS: CoachProfile[] = [
  {
    id: "c1", name: "Alex Coach",
    avatarUrl: "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?w=800",
    sports: ["Padel", "Tennis"], age: 32,
    bio: "Entraîneur diplômé, séances dynamiques.", ratePerHour: 1200,
    club: "RM Club Forback", location: "Grand Baie",
  },
  {
    id: "c2", name: "Priya Wellness",
    avatarUrl: "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=1600",
    sports: ["Yoga", "Pilate"], age: 28,
    bio: "Souplesse & respiration guidée.", ratePerHour: 900,
    club: "Zen Yoga Studio", location: "Pereybère",
  },
];

const CLUB_RM_SHARED_IMG = "https://images.unsplash.com/photo-1697036120726-2f2b423f8a23?w=1600";
const CLUB_PROFILES: Record<string, ClubProfile> = {
  "RM Club Tamarin": {
    id: "cl1", name: "RM Club Tamarin", imageUrl: CLUB_RM_SHARED_IMG, location: "Tamarin",
    infrastructures: ["4 courts de padel (2 indoor)", "Club-house", "Douches & vestiaires"],
    siteUrl: "https://rmclub.tamarin.example",
  },
  "RM Club Forback": {
    id: "cl2", name: "RM Club Forback", imageUrl: CLUB_RM_SHARED_IMG, location: "Forback",
    infrastructures: ["3 courts de padel", "Bar à smoothies", "Parking sécurisé"],
    siteUrl: "https://rmclub.forback.example",
  },
  "Tennis Club Labourdonnais": {
    id: "cl3", name: "Tennis Club Labourdonnais",
    imageUrl: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=1600", location: "Mapou",
    infrastructures: ["6 courts de tennis", "Proshop", "Éclairage nocturne"],
    siteUrl: "https://tcl.example",
  },
  "CrossFit Nord": {
    id: "cl4", name: "CrossFit Nord",
    imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1600", location: "Grand Baie",
    infrastructures: ["Zone WOD", "Haltéro", "Mobilité"],
    siteUrl: "https://crossfitnord.example",
  },
  "Isla padel": {
    id: "cl5", name: "Isla padel", imageUrl: CLUB_RM_SHARED_IMG, location: "Pereybère",
    infrastructures: ["2 courts padel", "Location raquettes", "Coaching"],
    siteUrl: "https://isla-padel.example",
  },
  "Ennoia": {
    id: "cl6", name: "Ennoia",
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1600", location: "Grand Baie",
    infrastructures: ["Wellness", "Spa", "Cours soft"],
    siteUrl: "https://ennoia.example",
  },
  "Zen Yoga Studio": {
    id: "cl7", name: "Zen Yoga Studio",
    imageUrl: "https://images.unsplash.com/photo-1518609571773-39b7d303a87a?w=1600", location: "Pereybère",
    infrastructures: ["Salle yoga", "Méditation guidée", "Vestiaires"],
    siteUrl: "https://zenyoga.example",
  },
  "Fit Lab Gym": {
    id: "cl8", name: "Fit Lab Gym",
    imageUrl: "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?w=1600", location: "Pereybère",
    infrastructures: ["Musculation", "Cardio", "Cours collectifs"],
    siteUrl: "https://fitlab.example",
  },
  "Squash Arena": {
    id: "cl9", name: "Squash Arena",
    imageUrl: "https://images.unsplash.com/photo-1604608247107-3d57a41f4aa5?w=1600", location: "Port Louis",
    infrastructures: ["3 courts squash", "Douches", "Proshop"],
    siteUrl: "https://squash-arena.example",
  },
};

const INITIAL_FRIENDS: Record<string, Set<string>> = {
  u1: new Set(["u2", "u3", "u4", "u5"]),
  u2: new Set(["u1", "u6"]),
  u3: new Set(["u1", "u7"]),
  u4: new Set(["u1", "u8"]),
  u5: new Set(["u1", "u9"]),
  u6: new Set(["u2"]),
  u7: new Set(["u3"]),
  u8: new Set(["u4"]),
  u9: new Set(["u5"]),
};
const INITIAL_MUTUALS: Record<string, Set<string>> = {
  u1: new Set(["u2", "u3", "u4", "u5"]),
  u2: new Set(["u1", "u6"]),
  u3: new Set(["u1", "u7"]),
  u4: new Set(["u1", "u8"]),
  u5: new Set(["u1", "u9"]),
  u6: new Set(["u2"]),
  u7: new Set(["u3"]),
  u8: new Set(["u4"]),
  u9: new Set(["u5"]),
};
const INITIAL_MESSAGES: ChatMessage[] = [
  { fromUserId: "u2", toUserId: "u1", text: "Salut ! On cale un padel ce soir ?", ts: Date.now() - 5 * 60 * 1000 },
  { fromUserId: "u3", toUserId: "u1", text: "Coucou ! Partante pour un padel demain ?", ts: Date.now() - 10 * 60 * 1000 },
  { fromUserId: "u4", toUserId: "u1", text: "Hey, dispo pour un tennis samedi ?", ts: Date.now() - 30 * 60 * 1000 },
];
const INITIAL_FEED_POSTS: FeedPost[] = [
  {
    id: `p${Math.random().toString(36).slice(2, 8)}`, userId: "u2",
    text: "Sortie running 10k au lever du soleil – qui veut se joindre ?",
    image: "https://images.unsplash.com/photo-1549576490-b0b4831ef60a?w=1200",
    ts: Date.now() - 60 * 60 * 1000,
  },
  {
    id: `p${Math.random().toString(36).slice(2, 8)}`, userId: "u3",
    text: "Super session de padel ce matin ! 💪",
    image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1200",
    ts: Date.now() - 2 * 60 * 60 * 1000,
  },
];
const INITIAL_SESSIONS: Session[] = [
  {
    id: "s1", creatorId: "u1", sport: "Padel", title: "Double mixte inter", description: "Cherche 2 joueurs niveau inter",
    date: "2025-10-20", time: "18:00", location: "Grand Baie", club: "RM Club Forback",
    maxParticipants: 4, participants: ["u1", "u2"], level: "Intermédiaire", isPublic: true, isCoached: false,
    status: "ouverte", boostedBy: [],
  },
  {
    id: "s2", creatorId: "u3", sport: "Padel", title: "Session compétition", description: "Niveau avancé requis",
    date: "2025-10-21", time: "20:00", location: "Grand Baie", club: "Tennis Club Labourdonnais",
    maxParticipants: 4, participants: ["u3", "u4"], level: "Compétition", isPublic: true, isCoached: false,
    status: "ouverte", boostedBy: [],
  },
  {
    id: "s3", creatorId: "u5", sport: "Yoga", title: "Yoga du matin", description: "Session relaxante",
    date: "2025-10-19", time: "07:00", location: "Pereybère", club: "Zen Yoga Studio",
    maxParticipants: 10, participants: ["u5", "u9"], level: "Débutant", isPublic: true, isCoached: false,
    status: "ouverte", boostedBy: ["u1"],
  },
];

function cn(...xs: any[]) { return xs.filter(Boolean).join(" "); }
function withinRadius(userLoc: string, targetLoc: string, radiusKm: number) {
  if (!userLoc || !targetLoc) return true;
  if (userLoc === targetLoc) return true;
  return radiusKm >= 15;
}
function nowMs() { return Date.now(); }

const HOME_BG_YOGA = "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=800";
const AUTH_BG = "https://vosplans.fr/wp-content/uploads/2024/11/Autorisation-pour-construire-un-terrain-de-tennis-ou-de-padel-VOSPLANS.webp";

type Page = "home" | "profil" | "feed" | "findme" | "friends" | "chat" | "coach" | "club" | "sessions";

export default function FitMeApp() {
  const [page, setPage] = useState<Page>("home");
  const [loginPseudo, setLoginPseudo] = useState("");
  const [loginPwd, setLoginPwd] = useState("");
  const [showPseudo, setShowPseudo] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(MOCK_USERS[0]);

  const [users, setUsers] = useState<UserProfile[]>(MOCK_USERS);
  const [coaches] = useState<CoachProfile[]>(MOCK_COACHS);
  const [likes, setLikes] = useState<Record<string, Set<string>>>({});
  const [skipped, setSkipped] = useState<Record<string, Set<string>>>({});
  const [mutuals, setMutuals] = useState<Record<string, Set<string>>>(INITIAL_MUTUALS);
  const [friends, setFriends] = useState<Record<string, Set<string>>>(INITIAL_FRIENDS);
  const [blocked, setBlocked] = useState<Record<string, Set<string>>>({});
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(INITIAL_FEED_POSTS);
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS);
  const [pendingHearts, setPendingHearts] = useState<Record<string, number>>({});
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  function addToMapSet(map: Record<string, Set<string>>, key: string, val: string) {
    const next = { ...map };
    const set = new Set(next[key] ?? []);
    set.add(val);
    next[key] = set;
    return next;
  }

  function removeFromMapSet(map: Record<string, Set<string>>, key: string, val: string) {
    const next = { ...map };
    const set = new Set(next[key] ?? []);
    set.delete(val);
    next[key] = set;
    return next;
  }

  function handleLogin() {
    const found = users.find((u) => u.pseudo.toLowerCase() === loginPseudo.trim().toLowerCase());
    if (found) {
      if (found.password === loginPwd) {
        setCurrentUser(found);
        setPage("feed");
      } else {
        alert("Mot de passe incorrect.");
      }
      return;
    }

    if (!loginPseudo || !loginPwd) {
      alert("Renseigne un pseudo et un mot de passe.");
      return;
    }

    const fresh: UserProfile = {
      id: `u${Math.random().toString(36).slice(2, 8)}`,
      pseudo: loginPseudo.trim(), password: loginPwd,
      avatarUrl: "", extraPhotos: [], bio: "", status: "", gender: "Homme", age: 25,
      sports: [], availability: [], location: "Grand Baie", radiusKm: 10, club: CLUBS[0],
    };
    const nextUsers = [fresh, ...users];
    setUsers(nextUsers);
    setCurrentUser(fresh);
    setPage("profil");
  }

  function handleLogout() {
    setCurrentUser(null);
    setPage("home");
  }

  const candidateProfiles = useMemo(() => {
    if (!currentUser) return [];
    const myBlocked = blocked[currentUser.id] ?? new Set();
    return users
      .filter((u) => u.id !== currentUser.id)
      .filter((u) => !myBlocked.has(u.id))
      .filter((u) => withinRadius(currentUser.location, u.location, currentUser.radiusKm))
      .filter((u) => {
        if (currentUser.sports.length === 0) return true;
        const mySports = new Set(currentUser.sports.map((s) => s.sport));
        return u.sports.some((s) => mySports.has(s.sport));
      });
  }, [users, currentUser, blocked]);

  const myLikes = likes[currentUser?.id ?? ""] ?? new Set();
  const myMutuals = mutuals[currentUser?.id ?? ""] ?? new Set();
  const myFriends = friends[currentUser?.id ?? ""] ?? new Set();
  const myBlocked = blocked[currentUser?.id ?? ""] ?? new Set();

  function likeUser(targetId: string) {
    if (!currentUser) return;
    setLikes((prev) => addToMapSet(prev, currentUser.id, targetId));
    const targetLikes = likes[targetId] ?? new Set();
    const isMutual = targetLikes.has(currentUser.id);
    if (isMutual) {
      setMutuals((prev) => addToMapSet(addToMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
      setFriends((prev) => addToMapSet(addToMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
      setMessages((prev) => [
        ...prev,
        { fromUserId: currentUser.id, toUserId: targetId, text: "Hey! Match réussi, on se planifie une session?", ts: nowMs() },
      ]);
    } else {
      setPendingHearts((prev) => ({ ...prev, [targetId]: (prev[targetId] ?? 0) + 1 }));
    }
  }

  function skipUser(targetId: string) {
    if (!currentUser) return;
    setSkipped((prev) => addToMapSet(prev, currentUser.id, targetId));
  }

  function blockUser(targetId: string) {
    if (!currentUser) return;
    setBlocked((prev) => addToMapSet(prev, currentUser.id, targetId));
    setFriends((prev) => removeFromMapSet(removeFromMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
    setMutuals((prev) => removeFromMapSet(removeFromMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
  }

  function removeFriend(targetId: string) {
    if (!currentUser) return;
    setFriends((prev) => removeFromMapSet(removeFromMapSet(prev, currentUser.id, targetId), targetId, currentUser.id));
  }

  function openChatWith(uid: string) {
    setSelectedChatId(uid);
    setPage("chat");
  }

  function BottomNav() {
    if (!currentUser) return null;
    const heartCount = pendingHearts[currentUser.id] ?? 0;
    const [showMenu, setShowMenu] = useState(false);

    const mainNavItems = [
      { id: "feed", label: "Feed", icon: Home },
      { id: "sessions", label: "Sessions", icon: Calendar },
      { id: "findme", label: "FindMe", icon: Flame, badge: heartCount },
      { id: "chat", label: "Messages", icon: MessageCircle },
      { id: "profil", label: "Profil", icon: User },
    ];

    const morePages = ["coach", "club", "friends"];

    if (morePages.includes(page)) {
      return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setPage("feed")}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Retour</span>
            </button>
            <div className="text-sm font-semibold text-gray-700">
              {page === "coach" && "Coachs"}
              {page === "club" && "Clubs"}
              {page === "friends" && "Amis"}
            </div>
            <div className="w-20" />
          </div>
        </div>
      );
    }

    return (
      <div className="relative bg-white border-t border-gray-200">
        <div className="flex items-center justify-around py-2">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPage(item.id as Page)}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-2xl transition-all ${
                  isActive ? `${BRAND_COLORS.primary.gradient} text-white shadow-lg` : "text-gray-500"
                }`}
              >
                <div className="relative">
                  <Icon className="w-6 h-6" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  function HomePage() {
    return (
      <div className="relative min-h-screen grid">
        <img src={BRAND_IMAGES.homeBackground} alt="background" className="absolute inset-0 w-full h-full object-cover" />
        <div className={`absolute inset-0 ${BRAND_COLORS.primary.gradient} opacity-80`} />

        <div className="relative z-10 grid place-items-center p-6">
          <div className="max-w-md w-full">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-3xl shadow-2xl mb-4 transform hover:scale-110 transition-transform">
                <Dumbbell className="w-10 h-10 text-pink-500" />
              </div>
              <h1 className="text-5xl font-extrabold text-white mb-3 drop-shadow-lg">{BRAND_NAME}</h1>
              <p className="text-xl text-white/90 font-medium">Trouve ton partenaire de sport idéal</p>
            </div>

            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8">
              <div className="grid gap-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Pseudo</label>
                  <div className="relative">
                    <StableInput
                      id="login-pseudo"
                      type={showPseudo ? "text" : "password"}
                      value={loginPseudo}
                      onChange={(v: string) => setLoginPseudo(v)}
                      placeholder="Entre ton pseudo"
                      autoComplete="username"
                      className="w-full px-4 py-3 pr-12 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none transition-colors"
                    />
                    <EyeButton
                      onClick={() => setShowPseudo((v) => !v)}
                      label={showPseudo ? "Masquer le pseudo" : "Afficher le pseudo"}
                      show={showPseudo}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Mot de passe</label>
                  <div className="relative">
                    <StableInput
                      id="login-pwd"
                      type={showPwd ? "text" : "password"}
                      value={loginPwd}
                      onChange={(v: string) => setLoginPwd(v)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full px-4 py-3 pr-12 rounded-2xl border-2 border-gray-200 focus:border-pink-500 outline-none transition-colors"
                    />
                    <EyeButton
                      onClick={() => setShowPwd((v) => !v)}
                      label={showPwd ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                      show={showPwd}
                    />
                  </div>
                </div>

                <button
                  onClick={handleLogin}
                  className={`mt-2 w-full py-4 rounded-2xl ${BRAND_COLORS.primary.gradient} text-white font-bold text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all`}
                >
                  Se connecter
                </button>

                <p className="text-center text-sm text-gray-600">
                  Pas encore de compte ? Entre un pseudo pour t'inscrire
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                <Users className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-white text-sm font-semibold">Rencontre</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                <Calendar className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-white text-sm font-semibold">Planifie</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                <Dumbbell className="w-8 h-8 text-white mx-auto mb-2" />
                <p className="text-white text-sm font-semibold">Entraîne-toi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function ProfilePage() {
    if (!currentUser) return null;

    const avatarFileRef = React.useRef<HTMLInputElement>(null);
    const extraFileRefs = React.useRef<(HTMLInputElement | null)[]>([]);

    function update(key: keyof UserProfile, val: any) {
      const next = { ...currentUser, [key]: val };
      setCurrentUser(next);
      setUsers((prev) => prev.map((u) => (u.id === next.id ? next : u)));
    }

    function toggleSport(s: SportKey) {
      const exists = currentUser.sports.find((x) => x.sport === s);
      let nextSports;
      if (exists) {
        nextSports = currentUser.sports.filter((x) => x.sport !== s);
      } else {
        nextSports = [...currentUser.sports, { sport: s, level: "Débutant" as Level }];
      }
      update("sports", nextSports);
    }

    function setSportLevel(s: SportKey, lvl: Level) {
      const next = currentUser.sports.map((x) => (x.sport === s ? { ...x, level: lvl } : x));
      update("sports", next);
    }

    function toggleDaySlot(day: string, slot: string) {
      const dayAvail = currentUser.availability.find((a) => a.day === day);
      let nextAvail: DayAvailability[];
      if (!dayAvail) {
        nextAvail = [...currentUser.availability, { day, slots: [slot] }];
      } else {
        const hasSlot = dayAvail.slots.includes(slot);
        if (hasSlot) {
          const newSlots = dayAvail.slots.filter((s) => s !== slot);
          if (newSlots.length === 0) {
            nextAvail = currentUser.availability.filter((a) => a.day !== day);
          } else {
            nextAvail = currentUser.availability.map((a) => (a.day === day ? { ...a, slots: newSlots } : a));
          }
        } else {
          nextAvail = currentUser.availability.map((a) => (a.day === day ? { ...a, slots: [...a.slots, slot] } : a));
        }
      }
      update("availability", nextAvail);
    }

    function setExtraPhoto(idx: number, url: string) {
      const arr = [...currentUser.extraPhotos];
      arr[idx] = url;
      update("extraPhotos", arr.filter(Boolean).slice(0, 3));
    }

    return (
      <div className="max-w-5xl mx-auto p-4 grid gap-6">
        <h2 className="text-2xl font-extrabold text-white drop-shadow-md">Mon profil</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white/95 rounded-2xl p-4 shadow">
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => avatarFileRef.current?.click()} className="relative group">
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} className="w-20 h-20 rounded-2xl object-cover" alt="avatar" />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-neutral-200 grid place-items-center">{currentUser.pseudo[0]?.toUpperCase()}</div>
                )}
                <span className="absolute inset-0 rounded-2xl hidden group-hover:grid place-items-center bg-black/40 text-white text-xs">Changer</span>
              </button>
              <input
                ref={avatarFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => update("avatarUrl", String(reader.result || ""));
                  reader.readAsDataURL(f);
                  e.target.value = "";
                }}
              />
            </div>
            <div className="mt-4 grid gap-2">
              <label className="text-sm">Bio (100 caractères max)</label>
              <textarea maxLength={100} rows={2} className="w-full px-3 py-2 rounded-xl border" value={currentUser.bio} onChange={(e) => update("bio", e.target.value)} placeholder="Parle brièvement de toi" />
              <div className="text-right text-xs text-neutral-500">{currentUser.bio.length}/100</div>
            </div>
            <div className="mt-4 grid gap-3">
              <label className="text-sm">Âge</label>
              <input type="number" min={18} max={100} className="px-3 py-2 rounded-xl border" value={currentUser.age} onChange={(e) => update("age", Number(e.target.value))} />
              <label className="text-sm">Situation amoureuse</label>
              <select className="px-3 py-2 rounded-xl border" value={currentUser.status} onChange={(e) => update("status", e.target.value)}>
                <option value="">(non renseigné)</option>
                <option>En couple</option>
                <option>Célibataire</option>
              </select>
              <label className="text-sm">Sexe</label>
              <select className="px-3 py-2 rounded-xl border" value={currentUser.gender} onChange={(e) => update("gender", e.target.value)}>
                <option>Homme</option>
                <option>Femme</option>
                <option>Non binaire</option>
              </select>
            </div>
          </div>

          <div className="bg-white/95 rounded-2xl p-4 shadow md:col-span-2">
            <h3 className="font-semibold mb-2">Photos supplémentaires (3 max)</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="relative group rounded-xl overflow-hidden border h-32 bg-neutral-50">
                  {currentUser.extraPhotos[i] ? (
                    <img src={currentUser.extraPhotos[i]} className="w-full h-full object-cover" alt={`extra-${i}`} />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-sm text-neutral-500">+ Ajouter</div>
                  )}
                  <button type="button" aria-label={`Choisir la photo ${i + 1}`} className="absolute inset-0" onClick={() => extraFileRefs.current[i]?.click()} />
                  <input
                    ref={(el) => (extraFileRefs.current[i] = el)}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => setExtraPhoto(i, String(reader.result || ""));
                      reader.readAsDataURL(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              ))}
            </div>
            <h3 className="font-semibold mt-6 mb-2">Sports & niveaux</h3>
            <div className="flex flex-wrap gap-2">
              {ALL_SPORTS.map((s) => {
                const on = !!currentUser.sports.find((x) => x.sport === s);
                return (
                  <button key={s} onClick={() => toggleSport(s)} className={cn("px-3 py-1 rounded-full border text-sm", on ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{s}</button>
                );
              })}
            </div>
            {currentUser.sports.length > 0 && (
              <div className="mt-3 grid gap-2">
                {currentUser.sports.map((ps) => (
                  <div key={ps.sport} className="flex items-center gap-3">
                    <div className="w-36 text-sm">{ps.sport}</div>
                    <select className="px-3 py-2 rounded-xl border" value={ps.level} onChange={(e) => setSportLevel(ps.sport, e.target.value as Level)}>
                      {LEVELS.map((lv) => (
                        <option key={lv}>{lv}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <h3 className="font-semibold mt-6 mb-2">Disponibilités (jour par jour)</h3>
            <div className="grid gap-3">
              {DAYS.map((day) => {
                const dayAvail = currentUser.availability.find((a) => a.day === day);
                return (
                  <div key={day} className="border rounded-xl p-3">
                    <div className="font-semibold mb-2">{day}</div>
                    <div className="flex flex-wrap gap-2">
                      {TIME_SLOTS.map((slot) => {
                        const selected = dayAvail?.slots.includes(slot) ?? false;
                        return (
                          <button key={slot} onClick={() => toggleDaySlot(day, slot)} className={cn("px-2 py-1 rounded-full border text-xs", selected ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>{slot}</button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <h3 className="font-semibold mt-6 mb-2">Localisation & recherche</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="grid gap-1">
                <label className="text-sm">Ville:</label>
                <input className="px-3 py-2 rounded-xl border w-full" value={currentUser.location} onChange={(e) => update("location", e.target.value)} placeholder="Ville / quartier" />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Rayon (km)</label>
                <input type="number" min={1} max={100} className="px-3 py-2 rounded-xl border" value={currentUser.radiusKm} onChange={(e) => update("radiusKm", Number(e.target.value))} />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Mon Club</label>
                <select className="px-3 py-2 rounded-xl border w-full" value={currentUser.club} onChange={(e) => update("club", e.target.value)}>
                  {CLUBS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function FeedPage() {
    if (!currentUser) return null;

    function publish(text: string, image?: string, sessionId?: string) {
      const p: FeedPost = {
        id: `p${Math.random().toString(36).slice(2, 8)}`,
        userId: currentUser.id,
        text,
        image,
        ts: nowMs(),
        sessionId,
      };
      setFeedPosts((prev) => [p, ...prev]);
    }

    return (
      <MobileFeedPage
        currentUser={currentUser}
        feedPosts={feedPosts}
        users={users}
        sessions={sessions}
        onPublish={publish}
      />
    );
  }

  function boostSession(sid: string) {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sid) return s;
        if (s.boostedBy.includes(currentUser.id)) return s;
        return { ...s, boostedBy: [...s.boostedBy, currentUser.id] };
      })
    );
  }

  function closeSession(sid: string) {
    setSessions((prev) => prev.map((s) => (s.id === sid ? { ...s, status: "fermée" as SessionStatus } : s)));
  }

  function createSession(sessionData: Partial<Session>) {
    if (!currentUser) return;
    const s: Session = {
      id: `s${Math.random().toString(36).slice(2, 8)}`,
      creatorId: sessionData.creatorId || currentUser.id,
      sport: sessionData.sport as SportKey || "Padel",
      title: sessionData.title || "",
      description: sessionData.description || "",
      date: sessionData.date || "",
      time: sessionData.time || "",
      location: sessionData.location || currentUser.location,
      club: sessionData.club || currentUser.club,
      maxParticipants: sessionData.maxParticipants || 4,
      participants: sessionData.participants || [currentUser.id],
      level: sessionData.level || "Intermédiaire",
      isPublic: sessionData.isPublic ?? true,
      isCoached: sessionData.isCoached ?? false,
      status: sessionData.status || "ouverte",
      boostedBy: sessionData.boostedBy || [],
    };
    setSessions((prev) => [s, ...prev]);
  }

  function FindMePage() {
    if (!currentUser) return null;

    return (
      <FindMeTinderComplete
        currentUser={currentUser}
        users={users}
        likes={likes}
        onLikeUser={likeUser}
        onSkipUser={skipUser}
      />
    );
  }

  function joinSession(sid: string) {
    if (!currentUser) return;
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sid) return s;
        if (s.participants.includes(currentUser.id)) return s;
        if (s.participants.length >= s.maxParticipants) {
          alert("Session complète.");
          return s;
        }
        return { ...s, participants: [...s.participants, currentUser.id] };
      })
    );
  }

  function FriendsPage() {
    if (!currentUser) return null;
    const [search, setSearch] = useState("");
    const [proposing, setProposing] = useState<string | null>(null);

    const ids = [...myFriends];
    let list = users.filter((u) => ids.includes(u.id));
    if (search) {
      list = list.filter((u) => u.pseudo.toLowerCase().includes(search.toLowerCase()));
    }

    const openSessions = sessions.filter((s) => s.creatorId === currentUser.id && s.status === "ouverte");

    function proposeSession(friendId: string, sessionId: string) {
      const s = sessions.find((sess) => sess.id === sessionId);
      if (!s) return;
      setMessages((prev) => [
        ...prev,
        { fromUserId: currentUser.id, toUserId: friendId, text: `Je t'invite à rejoindre ma session: ${s.title} le ${s.date} à ${s.time}`, ts: nowMs(), sessionProposal: sessionId },
      ]);
      setProposing(null);
      alert("Invitation envoyée !");
    }

    return (
      <div className="max-w-3xl mx-auto p-4 grid gap-3">
        <h3 className="text-xl font-extrabold text-white drop-shadow-md">Mes FitFriends</h3>
        <input className="px-3 py-2 rounded-xl border bg-white" placeholder="Rechercher un ami..." value={search} onChange={(e) => setSearch(e.target.value)} />
        {list.length === 0 && <div className="text-neutral-600 text-white">Aucun ami trouvé.</div>}
        {list.map((u) => (
          <div key={u.id} className="bg-white/95 rounded-2xl shadow p-4 flex items-center gap-3">
            {u.avatarUrl && <img src={u.avatarUrl} className="w-12 h-12 rounded-full object-cover" alt="friend" />}
            <div className="font-semibold">{u.pseudo}</div>
            <div className="ml-auto flex gap-2 flex-wrap">
              <button type="button" onClick={() => setProposing(u.id)} className="px-3 py-2 rounded-xl border text-sm">Proposer session</button>
              <button type="button" onClick={() => openChatWith(u.id)} className="px-3 py-2 rounded-xl bg-black text-white text-sm">Message</button>
              <button type="button" onClick={() => removeFriend(u.id)} className="px-3 py-2 rounded-xl border text-sm text-red-600">Supprimer</button>
              <button type="button" onClick={() => blockUser(u.id)} className="px-3 py-2 rounded-xl border text-sm text-red-700">Bloquer</button>
            </div>
          </div>
        ))}

        {proposing && (
          <div className="fixed inset-0 bg-black/50 grid place-items-center p-4 z-50" onClick={() => setProposing(null)}>
            <div className="bg-white rounded-2xl shadow max-w-md w-full p-6 grid gap-3" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold">Proposer une session</h3>
              {openSessions.length === 0 && <div className="text-neutral-600">Tu n'as aucune session ouverte.</div>}
              {openSessions.map((s) => (
                <div key={s.id} className="p-3 bg-neutral-50 rounded-xl">
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-sm text-neutral-600">{s.sport} · {s.date} à {s.time}</div>
                  <button type="button" onClick={() => proposeSession(proposing, s.id)} className="mt-2 w-full px-3 py-2 rounded-xl bg-black text-white">Envoyer</button>
                </div>
              ))}
              <button type="button" onClick={() => setProposing(null)} className="px-3 py-2 rounded-xl border">Annuler</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function ChatPage() {
    if (!currentUser) return null;
    const myId = currentUser.id;
    const matchIds = [...myMutuals];
    const matchUsers = users.filter((u) => matchIds.includes(u.id));
    const allCoaches = coaches;
    const allChats = [...matchUsers, ...allCoaches];

    const [activeId, setActiveId] = useState(selectedChatId ?? (allChats[0]?.id ?? null));
    const [search, setSearch] = useState("");
    const [sportFilter, setSportFilter] = useState<SportKey | "">("");

    useEffect(() => { if (!activeId && allChats[0]) setActiveId(allChats[0].id); }, [allChats.map((u) => u.id).join(","), activeId]);
    useEffect(() => { if (selectedChatId) setActiveId(selectedChatId); }, [selectedChatId]);

    let filteredChats = allChats;
    if (search) {
      filteredChats = filteredChats.filter((u) => {
        const name = "pseudo" in u ? u.pseudo : u.name;
        return name.toLowerCase().includes(search.toLowerCase());
      });
    }
    if (sportFilter) {
      filteredChats = filteredChats.filter((u) => {
        if ("pseudo" in u) {
          return u.sports.some((s) => s.sport === sportFilter);
        } else {
          return u.sports.includes(sportFilter);
        }
      });
    }

    const visibleMsgs = messages.filter((m) => nowMs() - m.ts <= 24 * 60 * 60 * 1000);
    const thread = visibleMsgs.filter((m) => (m.fromUserId === myId && m.toUserId === activeId) || (m.toUserId === myId && m.fromUserId === activeId));

    const [draft, setDraft] = useState("");
    const [proposing, setProposing] = useState(false);

    function send() {
      if (!activeId || !draft.trim()) return;
      setMessages((prev) => [...prev, { fromUserId: myId, toUserId: activeId, text: draft.trim(), ts: nowMs() }]);
      setDraft("");
    }

    const openSessions = sessions.filter((s) => s.creatorId === currentUser.id && s.status === "ouverte");

    function proposeSessionInChat(sessionId: string) {
      const s = sessions.find((sess) => sess.id === sessionId);
      if (!s || !activeId) return;
      setMessages((prev) => [
        ...prev,
        { fromUserId: currentUser.id, toUserId: activeId, text: `Je t'invite à rejoindre ma session: ${s.title} le ${s.date} à ${s.time}`, ts: nowMs(), sessionProposal: sessionId },
      ]);
      setProposing(false);
      alert("Invitation envoyée !");
    }

    return (
      <div className="grid md:grid-cols-3 gap-4 p-4 max-w-5xl mx-auto">
        <div className="bg-white/95 rounded-2xl shadow p-3">
          <div className="font-semibold mb-2">Conversations</div>
          <input className="w-full px-3 py-2 rounded-xl border mb-2" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="w-full px-3 py-2 rounded-xl border mb-2" value={sportFilter} onChange={(e) => setSportFilter(e.target.value as SportKey | "")}>
            <option value="">Tous les sports</option>
            {ALL_SPORTS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <div className="grid gap-2">
            {filteredChats.map((u) => {
              const name = "pseudo" in u ? u.pseudo : u.name;
              const isCoach = !("pseudo" in u);
              return (
                <button key={u.id} type="button" onClick={() => setActiveId(u.id)} className={cn("w-full text-left px-3 py-2 rounded-xl border", activeId === u.id ? "bg-black text-white" : "bg-white hover:bg-neutral-100")}>
                  {name} {isCoach && <span className="text-xs">(Coach)</span>}
                </button>
              );
            })}
            {filteredChats.length === 0 && <div className="text-neutral-600">Aucune conversation.</div>}
          </div>
        </div>
        <div className="bg-white/95 rounded-2xl shadow p-3 md:col-span-2 flex flex-col">
          <div className="font-semibold mb-2 flex items-center justify-between">
            <span>Chat (messages visibles 24h)</span>
            <button type="button" onClick={() => setProposing(true)} className="px-3 py-1 rounded-xl bg-black text-white text-sm">Proposer session</button>
          </div>
          <div className="flex-1 overflow-auto rounded-xl border p-3 flex flex-col gap-2">
            {thread.map((m, i) => (
              <div key={i} className={cn("max-w-[80%] px-3 py-2 rounded-xl", m.fromUserId === myId ? "self-end bg-black text-white" : "self-start bg-neutral-100")}>
                {m.text}
                {m.sessionProposal && (
                  <button type="button" onClick={() => joinSession(m.sessionProposal!)} className="mt-2 w-full px-2 py-1 rounded bg-white text-black text-xs">Rejoindre la session</button>
                )}
              </div>
            ))}
            {thread.length === 0 && <div className="text-neutral-500">Dis bonjour 👋</div>}
          </div>
          <div className="mt-3 flex gap-2">
            <input className="flex-1 px-3 py-2 rounded-xl border" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Écris un message" onKeyDown={(e) => { if (e.key === 'Enter') send(); }} />
            <button type="button" onClick={send} className="px-4 py-2 rounded-xl bg-black text-white">Envoyer</button>
          </div>
        </div>

        {proposing && (
          <div className="fixed inset-0 bg-black/50 grid place-items-center p-4 z-50" onClick={() => setProposing(false)}>
            <div className="bg-white rounded-2xl shadow max-w-md w-full p-6 grid gap-3" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-xl font-bold">Proposer une session</h3>
              {openSessions.length === 0 && <div className="text-neutral-600">Tu n'as aucune session ouverte.</div>}
              {openSessions.map((s) => (
                <div key={s.id} className="p-3 bg-neutral-50 rounded-xl">
                  <div className="font-semibold">{s.title}</div>
                  <div className="text-sm text-neutral-600">{s.sport} · {s.date} à {s.time}</div>
                  <button type="button" onClick={() => proposeSessionInChat(s.id)} className="mt-2 w-full px-3 py-2 rounded-xl bg-black text-white">Envoyer</button>
                </div>
              ))}
              <button type="button" onClick={() => setProposing(false)} className="px-3 py-2 rounded-xl border">Annuler</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  function CoachPage() {
    if (!currentUser) return null;
    const near = coaches.filter((c) => withinRadius(currentUser.location, c.location, currentUser.radiusKm));

    function contactCoach(coachId: string) {
      setMessages((prev) => [
        ...prev,
        { fromUserId: currentUser.id, toUserId: coachId, text: "Bonjour Coach, dispo pour une séance?", ts: nowMs() },
      ]);
      setPage("chat");
    }

    return <MobileCoachPage currentUser={currentUser} coaches={near} onContactCoach={contactCoach} />;
  }

  function ClubPage() {
    if (!currentUser) return null;

    const list = CLUBS.map(
      (name) =>
        CLUB_PROFILES[name] || {
          id: `unknown-${name}`,
          name,
          imageUrl: "https://images.unsplash.com/photo-1519750783826-e2420f4d687f?w=1600",
          location: "—",
          infrastructures: ["À compléter"],
          siteUrl: undefined,
        }
    );

    return <MobileClubPage clubs={list} />;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-md h-full bg-white relative overflow-hidden">
        <div className="absolute inset-0 flex flex-col">
          <div className="flex-1 overflow-hidden">
            {!currentUser && <HomePage />}
            {currentUser && page === "profil" && !isEditingProfile && <ProfilePageRevamp currentUser={currentUser} onLogout={handleLogout} onEditProfile={() => setIsEditingProfile(true)} />}
            {currentUser && page === "profil" && isEditingProfile && <ProfileEditPage currentUser={currentUser} onSave={(updatedUser) => { setCurrentUser(updatedUser); setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u)); setIsEditingProfile(false); }} onLogout={handleLogout} onCancel={() => setIsEditingProfile(false)} />}
            {currentUser && page === "feed" && <FeedPageRevamp currentUser={currentUser} feedPosts={feedPosts} users={users} sessions={sessions} />}
            {currentUser && page === "sessions" && <SessionsPageComplete currentUser={currentUser} sessions={sessions} users={users} friends={friends[currentUser.id] || new Set()} onJoinSession={joinSession} onBoostSession={boostSession} onCloseSession={closeSession} onCreateSession={createSession} />}
            {currentUser && page === "findme" && <FindMePage />}
            {currentUser && page === "friends" && <FriendsPage />}
            {currentUser && page === "chat" && <MessagesPageRevamp currentUser={currentUser} users={users} messages={messages} friends={friends[currentUser.id] || new Set()} onSendMessage={(toId, text) => setMessages(prev => [...prev, { fromUserId: currentUser.id, toUserId: toId, text, ts: nowMs() }])} selectedChatId={selectedChatId} onSelectChat={setSelectedChatId} />}
            {currentUser && page === "coach" && <CoachPage />}
            {currentUser && page === "club" && <ClubPage />}
          </div>
          {currentUser && <BottomNav />}
        </div>
      </div>
    </div>
  );
}
