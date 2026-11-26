import React, { useState } from 'react';
import { Calendar, Clock, MapPin, User } from 'lucide-react';
import { BirthInput } from '../types/astro';
import { CITIES } from '../lib/astrology/cities';
import { useLanguage } from '../contexts/LanguageContext';

interface BirthDetailsFormProps {
  initialValue?: Partial<BirthInput>;
  submitLabel?: string;
  onSubmit: (input: BirthInput) => void;
}

export const BirthDetailsForm: React.FC<BirthDetailsFormProps> = ({
  initialValue,
  submitLabel,
  onSubmit,
}) => {
  const { lang, t } = useLanguage();
  const [name, setName] = useState(initialValue?.name || '');
  const [dob, setDob] = useState(initialValue?.dob || '1996-05-14');
  const [birthTime, setBirthTime] = useState(initialValue?.birthTime || '08:30');
  const [selectedCity, setSelectedCity] = useState(
    initialValue?.locationName || CITIES[0].name
  );
  const [customCoords, setCustomCoords] = useState(false);
  const [lat, setLat] = useState(initialValue?.latitude ?? CITIES[0].latitude);
  const [lon, setLon] = useState(initialValue?.longitude ?? CITIES[0].longitude);
  const [tz, setTz] = useState(initialValue?.timezoneOffset ?? CITIES[0].timezoneOffset);
  const [error, setError] = useState('');

  const handleCityChange = (cityName: string) => {
    setSelectedCity(cityName);
    const found = CITIES.find((c) => c.name === cityName);
    if (found) {
      setLat(found.latitude);
      setLon(found.longitude);
      setTz(found.timezoneOffset);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(lang === 'hi' ? 'कृपया पूरा नाम दर्ज करें।' : 'Please enter a full name.');
      return;
    }
    if (!dob || !birthTime) {
      setError(lang === 'hi' ? 'जन्म तिथि और समय आवश्यक हैं।' : 'Date and time of birth are required.');
      return;
    }
    setError('');
    onSubmit({
      name: name.trim(),
      dob,
      birthTime,
      locationName: selectedCity.trim() || 'Custom Location',
      latitude: Number(lat),
      longitude: Number(lon),
      timezoneOffset: Number(tz),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-2.5 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-200">
          <User className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'पूरा नाम' : 'Full Name'}
        </label>
        <input
          type="text"
          className="input-cosmic"
          placeholder={lang === 'hi' ? 'उदा. आरव शर्मा' : 'e.g. Aarav Sharma'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <Calendar className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'जन्म तिथि' : 'Date of Birth'}
          </label>
          <input
            type="date"
            className="input-cosmic tabular-nums"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <Clock className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'जन्म समय (24 घंटे)' : 'Birth Time (24h)'}
          </label>
          <input
            type="time"
            className="input-cosmic tabular-nums"
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
            <MapPin className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'जन्म स्थान' : 'Birth Location'}
          </label>
          <button
            type="button"
            onClick={() => setCustomCoords(!customCoords)}
            className="text-xs text-purple-300 underline hover:text-amber-200 cursor-pointer"
          >
            {customCoords
              ? lang === 'hi'
                ? 'शहर सूची चुनें'
                : 'Use City List'
              : lang === 'hi'
                ? 'कस्टम अक्षांश/देशांतर'
                : 'Custom Lat/Lon'}
          </button>
        </div>

        {!customCoords ? (
          <select
            className="input-cosmic"
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
          >
            {CITIES.map((c) => (
              <option key={c.name} value={c.name} className="bg-slate-900">
                {c.name} ({c.stateOrCountry})
              </option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              className="input-cosmic sm:col-span-2"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              placeholder="City name"
            />
            <input
              type="number"
              step="0.0001"
              className="input-cosmic tabular-nums"
              value={lat}
              onChange={(e) => setLat(Number(e.target.value))}
              placeholder="Lat"
            />
            <input
              type="number"
              step="0.0001"
              className="input-cosmic tabular-nums"
              value={lon}
              onChange={(e) => setLon(Number(e.target.value))}
              placeholder="Lon"
            />
            <div className="sm:col-span-4">
              <label className="text-xs text-slate-400">
                {lang === 'hi' ? 'UTC अंतर (घंटे, जैसे IST = 5.5)' : 'UTC Offset (hours, e.g. 5.5 for IST)'}
              </label>
              <input
                type="number"
                step="0.25"
                className="input-cosmic mt-1 tabular-nums"
                value={tz}
                onChange={(e) => setTz(Number(e.target.value))}
              />
            </div>
          </div>
        )}
      </div>

      <button type="submit" className="btn-gold w-full py-3">
        {submitLabel || t('generateBtn')}
      </button>
    </form>
  );
};
