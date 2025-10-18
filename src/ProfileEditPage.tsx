import React, { useState } from "react";
import { Camera, X, ChevronDown, LogOut, Check } from "lucide-react";
import { BRAND_COLORS } from "./BrandConfig";

type SportKey = "Padel" | "Tennis" | "Course à pied" | "Musculation" | "Yoga" | "Pilate" | "CrossFit" | "Squash" | "Badminton" | "Pickleball";
type Level = "Débutant" | "Intermédiaire" | "Avancé" | "Compétition";
type Status = "Célibataire" | "En couple" | "";
type Gender = "Homme" | "Femme" | "Autre";

interface ProfileSport {
  sport: SportKey;
  level: Level;
}

interface DayAvailability {
  day: string;
  slots: string[];
}

interface UserProfile {
  id: string;
  pseudo: string;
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

const ALL_SPORTS: SportKey[] = ["Padel", "Tennis", "Badminton", "Pickleball", "Course à pied", "Musculation", "Yoga", "Pilate", "CrossFit", "Squash"];
const LEVELS: Level[] = ["Débutant", "Intermédiaire", "Avancé", "Compétition"];
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const TIME_SLOTS = [
  "07:00-09:00",
  "09:00-12:00",
  "12:00-14:00",
  "14:00-16:00",
  "16:00-18:00",
  "18:00-20:00",
  "20:00-22:00"
];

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

export default function ProfileEditPage({
  currentUser,
  onSave,
  onLogout,
  onCancel,
}: {
  currentUser: UserProfile;
  onSave: (user: UserProfile) => void;
  onLogout: () => void;
  onCancel: () => void;
}) {
  const [profile, setProfile] = useState<UserProfile>(currentUser);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const handleSportToggle = (sport: SportKey) => {
    const existing = profile.sports.find((s) => s.sport === sport);
    if (existing) {
      setProfile({
        ...profile,
        sports: profile.sports.filter((s) => s.sport !== sport),
      });
    } else {
      setProfile({
        ...profile,
        sports: [...profile.sports, { sport, level: "Intermédiaire" }],
      });
    }
  };

  const handleLevelChange = (sport: SportKey, level: Level) => {
    setProfile({
      ...profile,
      sports: profile.sports.map((s) => (s.sport === sport ? { ...s, level } : s)),
    });
  };

  const handleDayToggle = (day: string) => {
    const existing = profile.availability.find((a) => a.day === day);
    if (existing) {
      setProfile({
        ...profile,
        availability: profile.availability.filter((a) => a.day !== day),
      });
    } else {
      setProfile({
        ...profile,
        availability: [...profile.availability, { day, slots: [] }],
      });
    }
  };

  const handleSlotToggle = (day: string, slot: string) => {
    setProfile({
      ...profile,
      availability: profile.availability.map((a) => {
        if (a.day !== day) return a;
        const hasSlot = a.slots.includes(slot);
        return {
          ...a,
          slots: hasSlot ? a.slots.filter((s) => s !== slot) : [...a.slots, slot],
        };
      }),
    });
  };

  const isDaySelected = (day: string) => profile.availability.some((a) => a.day === day);
  const getDaySlots = (day: string) => profile.availability.find((a) => a.day === day)?.slots || [];

  return (
    <FindMeContainer>
      <div className="flex items-center justify-between p-4 sticky top-0 bg-white/10 backdrop-blur-sm z-10">
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-white rounded-full shadow-lg font-bold text-gray-700 hover:scale-105 transition-transform"
        >
          Annuler
        </button>
        <h1 className="text-white font-black text-xl">Éditer Profil</h1>
        <button
          onClick={() => onSave(profile)}
          className={`px-4 py-2 ${BRAND_COLORS.primary.gradient} rounded-full shadow-lg font-bold text-white hover:scale-105 transition-transform flex items-center gap-2`}
        >
          <Check className="w-5 h-5" />
          Sauver
        </button>
      </div>

      <div className="px-4 pb-4 space-y-4">
        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Photo de profil</h3>
          <div className="flex items-center gap-4">
            {profile.avatarUrl ? (
              <img src={profile.avatarUrl} className="w-24 h-24 rounded-3xl object-cover" alt="" />
            ) : (
              <div className={`w-24 h-24 rounded-3xl ${BRAND_COLORS.primary.gradient} flex items-center justify-center text-white text-3xl font-black`}>
                {profile.pseudo[0]}
              </div>
            )}
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full font-semibold text-gray-700">
              <Camera className="w-5 h-5" />
              Changer
            </button>
          </div>
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Photos supplémentaires (3 max)</h3>
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((idx) => {
              const photo = profile.extraPhotos[idx];
              return (
                <div key={idx} className="aspect-square rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center">
                  {photo ? (
                    <img src={photo} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <div className="text-center">
                      <Camera className="w-8 h-8 text-gray-400 mx-auto mb-1" />
                      <span className="text-xs text-gray-500">Ajouter</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-2">Bio (100 caractères max)</h3>
          <textarea
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value.slice(0, 100) })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500 resize-none"
            rows={3}
            maxLength={100}
          />
          <div className="text-right text-sm text-gray-500 mt-1">
            {profile.bio.length}/100
          </div>
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Situation amoureuse</h3>
          <select
            value={profile.status}
            onChange={(e) => setProfile({ ...profile, status: e.target.value as Status })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500 bg-white appearance-none"
          >
            <option value="">Non renseigné</option>
            <option value="Célibataire">Célibataire</option>
            <option value="En couple">En couple</option>
          </select>
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Sexe</h3>
          <select
            value={profile.gender}
            onChange={(e) => setProfile({ ...profile, gender: e.target.value as Gender })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500 bg-white appearance-none"
          >
            <option value="Homme">Homme</option>
            <option value="Femme">Femme</option>
            <option value="Autre">Autre</option>
          </select>
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Sports & niveaux</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {ALL_SPORTS.map((sport) => {
              const selected = profile.sports.some((s) => s.sport === sport);
              return (
                <button
                  key={sport}
                  onClick={() => handleSportToggle(sport)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all ${
                    selected
                      ? `${BRAND_COLORS.primary.gradient} text-white shadow-lg`
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {sport}
                </button>
              );
            })}
          </div>

          {profile.sports.length > 0 && (
            <div className="space-y-3 mt-4 pt-4 border-t-2">
              {profile.sports.map((sport) => (
                <div key={sport.sport} className="flex items-center justify-between">
                  <span className="font-semibold">{sport.sport}</span>
                  <select
                    value={sport.level}
                    onChange={(e) => handleLevelChange(sport.sport, e.target.value as Level)}
                    className="px-4 py-2 border-2 border-gray-200 rounded-full outline-none focus:border-pink-500 bg-white"
                  >
                    {LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Disponibilités</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {DAYS.map((day) => {
              const selected = isDaySelected(day);
              return (
                <button
                  key={day}
                  onClick={() => handleDayToggle(day)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all ${
                    selected
                      ? `${BRAND_COLORS.primary.gradient} text-white shadow-lg`
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {profile.availability.length > 0 && (
            <div className="space-y-4 mt-4 pt-4 border-t-2">
              {profile.availability.map((avail) => (
                <div key={avail.day}>
                  <div className="font-semibold mb-2">{avail.day}</div>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const selected = avail.slots.includes(slot);
                      return (
                        <button
                          key={slot}
                          onClick={() => handleSlotToggle(avail.day, slot)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            selected
                              ? `${BRAND_COLORS.primary.gradient} text-white`
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </FindMeCard>

        <FindMeCard className="p-6">
          <h3 className="font-bold text-lg mb-4">Localisation & recherche</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Ville</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500"
                placeholder="Grand Baie"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Nb de Km autour</label>
              <input
                type="number"
                value={profile.radiusKm}
                onChange={(e) => setProfile({ ...profile, radiusKm: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500"
                min="0"
                max="100"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Mon Club</label>
              <input
                type="text"
                value={profile.club}
                onChange={(e) => setProfile({ ...profile, club: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl outline-none focus:border-pink-500"
                placeholder="RM Club Forback"
              />
            </div>
          </div>
        </FindMeCard>

        <button
          onClick={onLogout}
          className="w-full py-4 bg-red-500 text-white rounded-3xl font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          Se déconnecter
        </button>
      </div>
    </FindMeContainer>
  );
}
