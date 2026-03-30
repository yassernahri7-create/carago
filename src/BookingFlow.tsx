import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Truck,
  UserRound,
  X
} from 'lucide-react';

const INTENT_COPY = {
  ar: {
    label: 'نوع الطلب',
    rent: 'أريد الكراء',
    buy: 'أريد الشراء',
    rentHint: 'حجز للاستعمال اليومي أو لمدة محددة.',
    buyHint: 'استفسار بخصوص الشراء أو عرض البيع.'
  },
  fr: {
    label: 'Type de demande',
    rent: 'Je veux louer',
    buy: 'Je veux acheter',
    rentHint: 'Pour une location courte ou longue duree.',
    buyHint: 'Pour une demande d achat ou une offre de vente.'
  },
  en: {
    label: 'Request type',
    rent: 'I want to rent',
    buy: 'I want to buy',
    rentHint: 'For a daily or longer rental booking.',
    buyHint: 'For a purchase or sales enquiry.'
  }
} as const;

type LocalizedTextValue =
  | string
  | {
      ar?: string;
      fr?: string;
      en?: string;
    };

type BookingCar = {
  price?: number | string;
  name?: LocalizedTextValue | null;
};

type BookingFlowProps = {
  car: BookingCar;
  brandName: string;
  whatsappPhone: string;
  currency: string;
  lang: 'ar' | 'fr' | 'en';
  formatPrice: (price: number) => string;
  resolveCarName: (value: LocalizedTextValue | null | undefined) => string;
  onClose: () => void;
  officeAddress?: string;
  cityLabel?: string;
  agencies?: Array<{ id: string; name: string; address: string }>;
  deliveryEnabled?: boolean;
};

type CopyShape = {
  title: string;
  steps: string[];
  stepTitles: string[];
  durationHint: string;
  datesHint: string;
  modeHint: string;
  addressHint: string;
  infoHint: string;
  continue: string;
  back: string;
  confirm: string;
  durationOptions: string[];
  pickupDate: string;
  returnDate: string;
  pickupTime: string;
  pickupMode: string;
  agencyPickup: string;
  delivery: string;
  chooseAgency: string;
  officeLabel: string;
  deliveryAddress: string;
  deliveryPlaceholder: string;
  fullName: string;
  phone: string;
  leadType: string;
  rentOption: string;
  buyOption: string;
  rentOptionHint: string;
  buyOptionHint: string;
  notes: string;
  notesPlaceholder: string;
  summary: string;
  total: string;
  car: string;
  requestType: string;
  mode: string;
  agency: string;
  required: string;
  invalidName: string;
  invalidPhone: string;
  noWhatsapp: string;
  whatsappTemplate: string;
};

const COPY: Record<'ar' | 'fr' | 'en', CopyShape> = {
  ar: {
    title: 'رحلة الحجز',
    steps: ['المدة', 'التواريخ', 'الاستلام', 'العنوان', 'البيانات'],
    stepTitles: ['اختر مدة الحجز', 'حدد التواريخ والوقت', 'طريقة الاستلام', 'أكد العنوان', 'معلومات العميل'],
    durationHint: 'اختر المدة المناسبة حتى نرسل طلب حجز واضح عبر واتساب.',
    datesHint: 'حدد تاريخ الاستلام والإرجاع والوقت المناسب.',
    modeHint: 'اختر هل تريد الاستلام من الوكالة أو التوصيل.',
    addressHint: 'أكد مكان الاستلام النهائي قبل إرسال الطلب.',
    infoHint: 'نحتاج اسمك ورقمك قبل تحويلك إلى واتساب.',
    continue: 'متابعة',
    back: 'رجوع',
    confirm: 'تأكيد عبر واتساب',
    durationOptions: ['يوم', 'يومان', '3 أيام', 'أسبوع', 'شهر'],
    pickupDate: 'تاريخ الاستلام',
    returnDate: 'تاريخ الإرجاع',
    pickupTime: 'الساعة',
    pickupMode: 'طريقة الاستلام',
    agencyPickup: 'الاستلام من الوكالة',
    delivery: 'التوصيل',
    chooseAgency: 'اختر الوكالة',
    officeLabel: 'الوكالة الرئيسية',
    deliveryAddress: 'عنوان التوصيل',
    deliveryPlaceholder: 'اكتب العنوان الكامل الذي تريد التوصيل إليه',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    notes: 'ملاحظات إضافية',
    notesPlaceholder: 'أي تفاصيل إضافية عن الطلب',
    summary: 'الملخص',
    total: 'الإجمالي',
    car: 'السيارة',
    mode: 'الاستلام',
    agency: 'الوكالة',
    required: 'يرجى إكمال هذه الخطوة أولاً.',
    invalidName: '???????? ?????????? ?????? ???????? ???? ?????????? ?????? ??????????.',
    invalidPhone: '???????? ?????????? ?????? ???????????? ????????.',
    noWhatsapp: 'رقم واتساب غير متوفر حالياً.',
    whatsappTemplate:
      'مرحبا {brandName}!%0A%0Aأرغب في حجز السيارة: {car}%0Aالمدة: {durationLabel}%0Aالاستلام: {pickupDate}%0Aالإرجاع: {returnDate}%0Aالساعة: {pickupTime}%0Aالطريقة: {pickupMode}%0Aالعنوان/الوكالة: {address}%0Aالاسم: {name}%0Aالهاتف: {phone}%0Aالملاحظات: {notes}%0Aالإجمالي: {price}'
  },
  fr: {
    title: 'Flow',
    steps: ['Duree', 'Date', 'Mode', 'Adresse', 'Infos'],
    stepTitles: ['Choisissez la duree', 'Choisissez les dates et l heure', 'Mode de recuperation', 'Confirmez l adresse', 'Informations client'],
    durationHint: 'Choisissez une duree claire avant lenvoi du lead WhatsApp.',
    datesHint: 'Selectionnez la date de recuperation, de retour et l heure.',
    modeHint: 'Choisissez entre recuperation en agence ou livraison.',
    addressHint: 'Confirmez le lieu final avant lenvoi du lead.',
    infoHint: 'Nous avons besoin du nom et du numero WhatsApp du client.',
    continue: 'Continuer',
    back: 'Retour',
    confirm: 'Confirmer sur WhatsApp',
    durationOptions: ['1 Jour', '2 Jours', '3 Jours', '1 Semaine', '1 Mois'],
    pickupDate: 'Date de recuperation',
    returnDate: 'Date de retour',
    pickupTime: 'Heure',
    pickupMode: 'Mode',
    agencyPickup: 'Recuperation en agence',
    delivery: 'Livraison',
    chooseAgency: 'Choisissez votre agence',
    officeLabel: 'Agence principale',
    deliveryAddress: 'Adresse de livraison',
    deliveryPlaceholder: 'Saisissez ladresse complete de livraison',
    fullName: 'Nom complet',
    phone: 'Telephone',
    notes: 'Notes',
    notesPlaceholder: 'Informations supplementaires pour le lead',
    summary: 'Recapitulatif',
    total: 'Total',
    car: 'Vehicule',
    mode: 'Mode',
    agency: 'Agence',
    required: 'Veuillez completer cette etape.',
    invalidName: 'Veuillez saisir un nom clair avec au moins 2 caracteres.',
    invalidPhone: 'Veuillez saisir un numero WhatsApp valide.',
    noWhatsapp: 'Le numero WhatsApp nest pas disponible.',
    whatsappTemplate:
      'Bonjour {brandName}!%0A%0AJe souhaite reserver: {car}%0ADuree: {durationLabel}%0ARecuperation: {pickupDate}%0ARetour: {returnDate}%0AHeure: {pickupTime}%0AMode: {pickupMode}%0AAdresse/Agence: {address}%0ANom: {name}%0ATelephone: {phone}%0ANotes: {notes}%0ATotal: {price}'
  },
  en: {
    title: 'Flow',
    steps: ['Duration', 'Date', 'Mode', 'Address', 'Info'],
    stepTitles: ['Choose the duration', 'Choose dates and time', 'Pickup mode', 'Confirm the address', 'Customer info'],
    durationHint: 'Pick a clear rental duration before sending the WhatsApp lead.',
    datesHint: 'Choose pickup date, return date, and preferred time.',
    modeHint: 'Choose between office pickup and delivery.',
    addressHint: 'Confirm the final pickup location before sending the lead.',
    infoHint: 'We need the customer name and WhatsApp number.',
    continue: 'Continue',
    back: 'Back',
    confirm: 'Confirm on WhatsApp',
    durationOptions: ['1 Day', '2 Days', '3 Days', '1 Week', '1 Month'],
    pickupDate: 'Pickup date',
    returnDate: 'Return date',
    pickupTime: 'Time',
    pickupMode: 'Mode',
    agencyPickup: 'Office pickup',
    delivery: 'Delivery',
    chooseAgency: 'Choose your office',
    officeLabel: 'Main office',
    deliveryAddress: 'Delivery address',
    deliveryPlaceholder: 'Enter the full delivery address',
    fullName: 'Full name',
    phone: 'Phone number',
    notes: 'Notes',
    notesPlaceholder: 'Extra information for the lead',
    summary: 'Summary',
    total: 'Total',
    car: 'Car',
    mode: 'Mode',
    agency: 'Office',
    required: 'Please complete this step first.',
    invalidName: 'Please enter a clear name with at least 2 characters.',
    invalidPhone: 'Please enter a valid WhatsApp phone number.',
    noWhatsapp: 'WhatsApp number is currently unavailable.',
    whatsappTemplate:
      'Hello {brandName}!%0A%0AI want to reserve: {car}%0ADuration: {durationLabel}%0APickup: {pickupDate}%0AReturn: {returnDate}%0ATime: {pickupTime}%0AMode: {pickupMode}%0AAddress/Office: {address}%0AName: {name}%0APhone: {phone}%0ANotes: {notes}%0ATotal: {price}'
  }
};

const DURATIONS = [
  { days: 1 },
  { days: 2 },
  { days: 3 },
  { days: 7 },
  { days: 30 }
];

const TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '16:00', '18:00', '20:00'];

function toDateInputValue(date: Date) {
  return date.toISOString().split('T')[0];
}

function addDays(value: string, days: number) {
  const next = new Date(value);
  next.setDate(next.getDate() + days);
  return toDateInputValue(next);
}

function formatLocalDate(value: string, locale: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function replaceTokens(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_match, key) => values[key] || '');
}

export default function BookingFlow({
  car,
  brandName,
  whatsappPhone,
  currency,
  lang,
  formatPrice,
  resolveCarName,
  onClose,
  officeAddress = '',
  cityLabel = '',
  agencies = [],
  deliveryEnabled = true
}: BookingFlowProps) {
  const copy = COPY[lang];
  const intentCopy = INTENT_COPY[lang];
  const isRtl = lang === 'ar';
  const locale = lang === 'ar' ? 'ar-MA' : lang === 'fr' ? 'fr-FR' : 'en-GB';
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 900 : false));
  const tomorrow = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return toDateInputValue(date);
  }, []);

  const [step, setStep] = useState(0);
  const [durationDays, setDurationDays] = useState(1);
  const [pickupDate, setPickupDate] = useState(tomorrow);
  const [returnDate, setReturnDate] = useState(addDays(tomorrow, 1));
  const [pickupTime, setPickupTime] = useState('10:00');
  const [pickupMode, setPickupMode] = useState<'agency' | 'delivery'>('agency');
  const [selectedAgencyId, setSelectedAgencyId] = useState(agencies[0]?.id || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [leadIntent, setLeadIntent] = useState<'rent' | 'buy'>('rent');
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    setReturnDate(addDays(pickupDate, durationDays));
  }, [durationDays, pickupDate]);

  useEffect(() => {
    if (!deliveryEnabled) {
      setPickupMode('agency');
    }
  }, [deliveryEnabled]);

  useEffect(() => {
    if (agencies.length === 0) {
      setSelectedAgencyId('');
      return;
    }

    if (!agencies.some((agency) => agency.id === selectedAgencyId)) {
      setSelectedAgencyId(agencies[0].id);
    }
  }, [agencies, selectedAgencyId]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setIsCompact(window.innerWidth < 900);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const totalPrice = (Number(car?.price) || 0) * durationDays;
  const carName = resolveCarName(car?.name);
  const selectedDurationIndex = Math.max(0, DURATIONS.findIndex((option) => option.days === durationDays));
  const selectedDurationLabel = copy.durationOptions[selectedDurationIndex] || `${durationDays}`;
  const selectedAgency = agencies.find((agency) => agency.id === selectedAgencyId) || agencies[0];
  const trimmedName = fullName.trim();
  const trimmedPhone = phone.trim();
  const finalAddress = pickupMode === 'agency'
    ? selectedAgency?.address || officeAddress || cityLabel || copy.officeLabel
    : deliveryAddress.trim();
  const stepHints = [
    copy.durationHint,
    copy.datesHint,
    copy.modeHint,
    copy.addressHint,
    lang === 'ar'
      ? 'أدخل الاسم ورقم الهاتف ثم اختر هل الطلب للكراء أو للشراء.'
      : lang === 'fr'
        ? 'Ajoutez le nom, le numero WhatsApp, puis choisissez location ou achat.'
        : 'Add the name, WhatsApp number, then choose rent or buy.'
  ];
  const stepIcons = [Clock3, CalendarDays, Building2, MapPin, UserRound];
  const canContinue = [
    durationDays > 0,
    Boolean(pickupDate && returnDate && pickupTime),
    Boolean(pickupMode),
    pickupMode === 'agency' ? Boolean(selectedAgency || officeAddress || cityLabel) : Boolean(deliveryAddress.trim()),
    Boolean(trimmedName && trimmedPhone && leadIntent)
  ][step];

  const validateLeadInfo = () => {
    let valid = true;

    if (trimmedName.length < 2) {
      setNameError(copy.invalidName);
      valid = false;
    } else {
      setNameError('');
    }

    const normalizedPhone = trimmedPhone.replace(/[^\d+]/g, '');
    const parsedPhone = parsePhoneNumberFromString(
      normalizedPhone.startsWith('+') ? normalizedPhone : `+${normalizedPhone}`,
      'MA'
    );

    if (!parsedPhone || !parsedPhone.isValid()) {
      setPhoneError(copy.invalidPhone);
      valid = false;
    } else {
      setPhoneError('');
    }

    return valid;
  };

  const goNext = () => {
    if (!canContinue) {
      alert(copy.required);
      return;
    }

    if (step === copy.steps.length - 1 && !validateLeadInfo()) {
      return;
    }

    setStep((current) => Math.min(current + 1, copy.steps.length - 1));
  };

  const goBack = () => setStep((current) => Math.max(current - 1, 0));

  const submitToWhatsApp = () => {
    if (!whatsappPhone) {
      alert(copy.noWhatsapp);
      return;
    }

    if (!validateLeadInfo()) {
      return;
    }

    const message = replaceTokens(copy.whatsappTemplate, {
      brandName,
      car: carName,
      durationLabel: leadIntent === 'buy' ? '-' : selectedDurationLabel,
      pickupDate: leadIntent === 'buy' ? '-' : formatLocalDate(pickupDate, locale),
      returnDate: leadIntent === 'buy' ? '-' : formatLocalDate(returnDate, locale),
      pickupTime: leadIntent === 'buy' ? '-' : pickupTime,
      pickupMode: leadIntent === 'buy' ? '-' : (pickupMode === 'agency' ? copy.agencyPickup : copy.delivery),
      address: leadIntent === 'buy' ? '-' : finalAddress,
      name: trimmedName,
      phone: trimmedPhone,
      notes: leadIntent === 'buy' ? intentCopy.buy : intentCopy.rent,
      intent: leadIntent === 'buy' ? intentCopy.buy : intentCopy.rent,
      price: `${formatPrice(totalPrice)} ${currency}`
    });

    window.open(`https://wa.me/${whatsappPhone}?text=${message}`, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div
        style={{
          ...shellStyle,
          direction: isRtl ? 'rtl' : 'ltr',
          maxWidth: isCompact ? 520 : 700,
          maxHeight: isCompact ? '96vh' : '90vh',
          borderRadius: isCompact ? 24 : 28
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ ...headerStyle, padding: isCompact ? '1rem 1rem 0.85rem' : '1rem 1.1rem 0.9rem' }}>
          <div style={headerTopStyle}>
            <div style={brandBlockStyle}>
              <div style={brandIconStyle}>
                <CalendarDays size={22} />
              </div>
              <div>
                <div style={{ ...titleStyle, fontSize: isCompact ? '1.05rem' : '1.22rem' }}>
                  <span>{carName}</span>
                  <span style={{ color: '#7d9486' }}>•</span>
                  <span>{copy.title}</span>
                </div>
                <div style={brandNameStyle}>{brandName}</div>
              </div>
            </div>

            <div style={{ ...priceBlockStyle, textAlign: isRtl ? 'left' : 'right' }}>
              <div style={priceLabelStyle}>{copy.total}</div>
              <div style={{ ...priceValueStyle, fontSize: isCompact ? '1.08rem' : '1.28rem' }}>{formatPrice(totalPrice)} {currency}</div>
            </div>

            <button onClick={onClose} style={closeButtonStyle}>
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${copy.steps.length}, 1fr)`, gap: isCompact ? '0.3rem' : '0.45rem' }}>
            {copy.steps.map((label, index) => {
              const active = index <= step;
              const current = index === step;
              const StepIcon = stepIcons[index];
              return (
                <div key={label}>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 999,
                      background: active ? 'linear-gradient(90deg, #0055ff, #4ea3ff)' : 'rgba(255,255,255,0.08)',
                      marginBottom: 8,
                      boxShadow: active ? '0 10px 18px rgba(0,85,255,0.22)' : 'none'
                    }}
                  />
                  <div style={{ ...stepLabelStyle, color: active ? '#7bc0ff' : 'rgba(255,255,255,0.42)', fontWeight: current ? 900 : 700, fontSize: isCompact ? '0.68rem' : '0.8rem' }}>
                    {!isCompact ? <StepIcon size={15} /> : null}
                    <span>{label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ ...contentStyle, padding: isCompact ? '0.9rem' : '1rem', background: isCompact ? 'linear-gradient(180deg, rgba(8,15,28,0.96) 0%, rgba(5,10,20,0.98) 100%)' : contentStyle.background }}>
          <div style={stepHeaderStyle}>
            <div>
              <div style={{ ...stepTitleStyle, fontSize: isCompact ? '1.15rem' : '1.38rem' }}>{copy.stepTitles[step]}</div>
              <div style={stepHintStyle}>{stepHints[step]}</div>
            </div>
            <div style={stepBadgeStyle}>{step + 1} / {copy.steps.length}</div>
          </div>

          {step === 0 ? (
            <div style={{ ...durationGridStyle, gridTemplateColumns: isCompact ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(120px, 1fr))', gap: isCompact ? '0.65rem' : '0.75rem' }}>
              {DURATIONS.map((option, index) => {
                const selected = durationDays === option.days;
                return (
                  <button
                    key={option.days}
                    onClick={() => setDurationDays(option.days)}
                    style={{
                      ...durationCardStyle,
                      border: selected ? '2px solid #1d74ff' : '1px solid rgba(255,255,255,0.09)',
                      background: selected ? 'linear-gradient(180deg, rgba(0,85,255,0.22) 0%, rgba(9,20,43,0.94) 100%)' : 'rgba(12,20,34,0.9)',
                      boxShadow: selected ? '0 18px 32px rgba(0,85,255,0.2)' : '0 10px 24px rgba(0,0,0,0.18)',
                      padding: isCompact ? '0.85rem 0.6rem' : '0.9rem 0.7rem'
                    }}
                  >
                    <div style={{ ...iconTileStyle, background: selected ? 'rgba(0,85,255,0.18)' : 'rgba(255,255,255,0.05)', width: isCompact ? 48 : 54, height: isCompact ? 48 : 54, borderRadius: isCompact ? 16 : 18, margin: '0 auto 0.7rem' }}>
                      <Clock3 size={isCompact ? 22 : 24} style={{ color: selected ? '#66b2ff' : 'rgba(255,255,255,0.65)' }} />
                    </div>
                    <div style={{ ...durationTitleStyle, fontSize: isCompact ? '0.92rem' : '0.98rem', color: '#f4f8ff', marginBottom: 6 }}>{copy.durationOptions[index]}</div>
                    <div style={{ ...durationPriceStyle, fontSize: isCompact ? '1.08rem' : '1.22rem', color: '#4ea3ff' }}>{formatPrice((Number(car?.price) || 0) * option.days)}</div>
                    <div style={{ ...durationCurrencyStyle, color: 'rgba(255,255,255,0.55)', fontSize: isCompact ? '0.72rem' : '0.8rem' }}>{currency}</div>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === 1 ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <label style={fieldWrapStyle}>
                <span style={fieldLabelStyle}>{copy.pickupDate}</span>
                <input type="date" min={toDateInputValue(new Date())} value={pickupDate} onChange={(event) => setPickupDate(event.target.value)} style={{ ...inputStyle, padding: isCompact ? '0.85rem 0.95rem' : inputStyle.padding }} />
              </label>
              <label style={fieldWrapStyle}>
                <span style={fieldLabelStyle}>{copy.returnDate}</span>
                <input type="date" min={pickupDate} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} style={{ ...inputStyle, padding: isCompact ? '0.85rem 0.95rem' : inputStyle.padding }} />
              </label>
              <div>
                <div style={{ ...fieldLabelStyle, marginBottom: '0.6rem' }}>{copy.pickupTime}</div>
                <div style={{ ...timeGridStyle, gridTemplateColumns: isCompact ? 'repeat(3, minmax(0, 1fr))' : timeGridStyle.gridTemplateColumns, gap: isCompact ? '0.45rem' : '0.6rem' }}>
                  {TIMES.map((slot) => {
                    const selected = pickupTime === slot;
                    return (
                      <button
                        key={slot}
                        onClick={() => setPickupTime(slot)}
                        style={{
                          ...choiceStyle,
                          borderColor: selected ? '#1d74ff' : 'rgba(255,255,255,0.09)',
                          background: selected ? 'rgba(0,85,255,0.18)' : 'rgba(12,20,34,0.92)',
                          boxShadow: selected ? '0 12px 24px rgba(0,85,255,0.18)' : 'none',
                          color: selected ? '#eef7ff' : 'rgba(255,255,255,0.72)',
                          padding: isCompact ? '0.72rem 0.35rem' : '0.8rem 0.55rem',
                          fontSize: isCompact ? '0.82rem' : '0.92rem'
                        }}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div style={{ ...modeGridStyle, gridTemplateColumns: isCompact ? '1fr' : 'repeat(auto-fit, minmax(220px, 1fr))' }}>
              <button
                onClick={() => setPickupMode('agency')}
                style={{
                  ...modeCardStyle,
                  borderColor: pickupMode === 'agency' ? '#1d74ff' : 'rgba(255,255,255,0.09)',
                  background: pickupMode === 'agency' ? 'rgba(0,85,255,0.16)' : 'rgba(12,20,34,0.92)',
                  boxShadow: pickupMode === 'agency' ? '0 18px 32px rgba(0,85,255,0.18)' : '0 8px 24px rgba(0,0,0,0.18)',
                  padding: isCompact ? '1rem' : '1.1rem'
                }}
              >
                <div style={modeIconWrapStyle(pickupMode === 'agency')}>
                  <Building2 size={isCompact ? 26 : 30} style={{ color: pickupMode === 'agency' ? '#66b2ff' : 'rgba(255,255,255,0.65)' }} />
                </div>
                <div style={{ ...modeTitleStyle, fontSize: isCompact ? '1.05rem' : '1.15rem', color: '#f4f8ff' }}>{copy.agencyPickup}</div>
                <div style={modeMetaStyle}>{selectedAgency?.address || officeAddress || cityLabel || copy.officeLabel}</div>
              </button>
              {deliveryEnabled ? (
                <button
                  onClick={() => setPickupMode('delivery')}
                  style={{
                    ...modeCardStyle,
                    borderColor: pickupMode === 'delivery' ? '#1d74ff' : 'rgba(255,255,255,0.09)',
                    background: pickupMode === 'delivery' ? 'rgba(0,85,255,0.16)' : 'rgba(12,20,34,0.92)',
                    boxShadow: pickupMode === 'delivery' ? '0 18px 32px rgba(0,85,255,0.18)' : '0 8px 24px rgba(0,0,0,0.18)',
                    padding: isCompact ? '1rem' : '1.1rem'
                  }}
                >
                  <div style={modeIconWrapStyle(pickupMode === 'delivery')}>
                    <Truck size={isCompact ? 26 : 30} style={{ color: pickupMode === 'delivery' ? '#66b2ff' : 'rgba(255,255,255,0.65)' }} />
                  </div>
                  <div style={{ ...modeTitleStyle, fontSize: isCompact ? '1.05rem' : '1.15rem', color: '#f4f8ff' }}>{copy.delivery}</div>
                  <div style={modeMetaStyle}>{cityLabel || officeAddress || copy.deliveryAddress}</div>
                </button>
              ) : null}
            </div>
          ) : null}

          {step === 3 ? (
            pickupMode === 'agency' ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {agencies.length > 1 ? (
                  <div style={fieldLabelStyle}>{copy.chooseAgency}</div>
                ) : null}
                {(agencies.length > 0 ? agencies : [{ id: 'fallback', name: copy.officeLabel, address: officeAddress || cityLabel || '-' }]).map((agency) => {
                  const selected = (selectedAgency?.id || 'fallback') === agency.id;
                  return (
                    <button
                      key={agency.id}
                      onClick={() => setSelectedAgencyId(agency.id)}
                      style={{
                        ...summaryCardStyle,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.85rem',
                        textAlign: 'left',
                        border: selected ? '2px solid #1d74ff' : '1px solid rgba(255,255,255,0.09)',
                        background: selected ? 'rgba(0,85,255,0.16)' : 'rgba(12,20,34,0.92)',
                        boxShadow: selected ? '0 14px 28px rgba(0,85,255,0.16)' : 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ ...iconTileStyle, width: isCompact ? 50 : 56, height: isCompact ? 50 : 56, borderRadius: 18, background: selected ? 'rgba(0,85,255,0.18)' : 'rgba(255,255,255,0.05)', flexShrink: 0, margin: 0 }}>
                        <MapPin size={isCompact ? 22 : 24} style={{ color: selected ? '#66b2ff' : 'rgba(255,255,255,0.65)' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 900, fontSize: isCompact ? '0.94rem' : '1rem', marginBottom: 4, color: '#eef7ff' }}>{agency.name}</div>
                        <div style={{ color: 'rgba(255,255,255,0.62)', fontSize: isCompact ? '0.8rem' : '0.88rem' }}>{agency.address}</div>
                      </div>
                      {selected ? <CheckCircle2 size={20} style={{ color: '#4ea3ff', flexShrink: 0 }} /> : null}
                    </button>
                  );
                })}
              </div>
            ) : (
              <label style={fieldWrapStyle}>
                <span style={fieldLabelStyle}>{copy.deliveryAddress}</span>
                <textarea value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} placeholder={copy.deliveryPlaceholder} style={{ ...inputStyle, minHeight: isCompact ? 110 : 130, resize: 'vertical' }} />
              </label>
            )
          ) : null}

          {step === 4 ? (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: isCompact ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(220px, 1fr))', gap: isCompact ? '0.7rem' : '1rem' }}>
                <label style={{ ...fieldWrapStyle, gap: isCompact ? '0.35rem' : fieldWrapStyle.gap }}>
                  <span style={fieldLabelStyle}>{copy.fullName}</span>
                  <div style={{ ...inputShellStyle, padding: isCompact ? '0.65rem 0.8rem' : inputShellStyle.padding }}>
                    <UserRound size={18} style={{ color: '#7a9083' }} />
                    <input
                      value={fullName}
                      onChange={(event) => {
                        setFullName(event.target.value);
                        if (nameError) setNameError('');
                      }}
                      style={inputFieldStyle}
                    />
                  </div>
                  {nameError ? <div style={errorTextStyle}>{nameError}</div> : null}
                </label>
                <label style={{ ...fieldWrapStyle, gap: isCompact ? '0.35rem' : fieldWrapStyle.gap }}>
                  <span style={fieldLabelStyle}>{copy.phone}</span>
                  <div style={{ ...inputShellStyle, padding: isCompact ? '0.65rem 0.8rem' : inputShellStyle.padding }}>
                    <Phone size={18} style={{ color: '#7a9083' }} />
                    <input
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        if (phoneError) setPhoneError('');
                      }}
                      style={{ ...inputFieldStyle, direction: 'ltr', textAlign: 'left' }}
                      placeholder="+212..."
                    />
                  </div>
                  {phoneError ? <div style={errorTextStyle}>{phoneError}</div> : null}
                </label>
              </div>
              <div style={fieldWrapStyle}>
                <span style={fieldLabelStyle}>{intentCopy.label}</span>
                <div style={{ ...modeGridStyle, gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, minmax(0, 1fr))', gap: isCompact ? '0.75rem' : '0.9rem' }}>
                  {([
                    { key: 'rent', label: intentCopy.rent, hint: intentCopy.rentHint, icon: CalendarDays },
                    { key: 'buy', label: intentCopy.buy, hint: intentCopy.buyHint, icon: MessageCircle }
                  ] as const).map((option) => {
                    const selected = leadIntent === option.key;
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.key}
                        onClick={() => setLeadIntent(option.key)}
                        style={{
                          ...modeCardStyle,
                          borderColor: selected ? '#1d74ff' : 'rgba(255,255,255,0.09)',
                          background: selected ? 'rgba(0,85,255,0.16)' : 'rgba(12,20,34,0.92)',
                          boxShadow: selected ? '0 18px 32px rgba(0,85,255,0.18)' : '0 8px 24px rgba(0,0,0,0.18)',
                          padding: isCompact ? '0.95rem' : '1rem',
                          textAlign: isRtl ? 'right' : 'left'
                        }}
                      >
                        <div style={modeIconWrapStyle(selected)}>
                          <Icon size={isCompact ? 22 : 24} style={{ color: selected ? '#66b2ff' : 'rgba(255,255,255,0.65)' }} />
                        </div>
                        <div style={{ ...modeTitleStyle, fontSize: isCompact ? '0.98rem' : '1.05rem', color: '#f4f8ff' }}>{option.label}</div>
                        <div style={modeMetaStyle}>{option.hint}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isCompact ? (
                <div style={{ ...summaryCardStyle, boxShadow: '0 18px 36px rgba(0,0,0,0.18)', padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.8rem', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#eef7ff' }}>{copy.summary}</div>
                    <CheckCircle2 size={22} style={{ color: '#4ea3ff' }} />
                  </div>
                  <SummaryRow label={copy.car} value={carName} />
                  <SummaryRow label={intentCopy.label} value={leadIntent === 'buy' ? intentCopy.buy : intentCopy.rent} />
                  {leadIntent === 'rent' ? (
                    <>
                      <SummaryRow label={copy.total} value={`${formatPrice(totalPrice)} ${currency}`} strong />
                      <SummaryRow label={copy.pickupDate} value={formatLocalDate(pickupDate, locale)} />
                      <SummaryRow label={copy.returnDate} value={formatLocalDate(returnDate, locale)} />
                      <SummaryRow label={copy.pickupTime} value={pickupTime} />
                      <SummaryRow label={copy.mode} value={pickupMode === 'agency' ? copy.agencyPickup : copy.delivery} />
                      <SummaryRow label={pickupMode === 'agency' ? copy.agency : copy.deliveryAddress} value={pickupMode === 'agency' ? (selectedAgency?.name || copy.officeLabel) : (finalAddress || '-')} />
                      {pickupMode === 'agency' ? <SummaryRow label={copy.deliveryAddress} value={finalAddress || '-'} /> : null}
                    </>
                  ) : (
                    <SummaryRow label={copy.total} value={`${formatPrice(totalPrice)} ${currency}`} strong />
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div style={{ ...footerStyle, padding: isCompact ? '0.75rem 0.9rem 0.9rem' : '0.85rem 1.1rem 1rem', flexDirection: isCompact ? 'column-reverse' : 'row', alignItems: isCompact ? 'stretch' : 'center' }}>
          <button onClick={step === 0 ? onClose : goBack} style={{ ...backButtonStyle, fontSize: isCompact ? '0.92rem' : '1rem', width: isCompact ? '100%' : 'auto', justifyContent: isCompact ? 'center' : 'flex-start', padding: isCompact ? '0.3rem 0' : undefined }}>
            {isRtl ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}
            {copy.back}
          </button>
          <button
            onClick={step === copy.steps.length - 1 ? submitToWhatsApp : goNext}
            style={{
              ...primaryButtonStyle,
              opacity: canContinue || step === copy.steps.length - 1 ? 1 : 0.6,
              minWidth: isCompact ? 190 : 220,
              width: isCompact ? '100%' : 'auto',
              fontSize: isCompact ? '0.95rem' : '1rem',
              padding: isCompact ? '0.9rem 1.2rem' : '0.95rem 1.35rem'
            }}
          >
            {step === copy.steps.length - 1 ? copy.confirm : copy.continue}
            {isRtl ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function SummaryRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
      <div style={{ color: 'rgba(255,255,255,0.56)', fontWeight: 700 }}>{label}</div>
      <div style={{ color: strong ? '#4ea3ff' : '#eef7ff', fontWeight: strong ? 900 : 800, textAlign: 'right' }}>{value}</div>
    </div>
  );
}

const overlayStyle: CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 10020,
  background: 'rgba(0,0,0,0.68)',
  backdropFilter: 'blur(14px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '1rem'
};

const shellStyle: CSSProperties = {
  width: '100%',
  maxWidth: 760,
  maxHeight: '94vh',
  overflow: 'hidden',
  background: 'linear-gradient(180deg, rgba(10,18,32,0.98) 0%, rgba(6,12,24,0.98) 100%)',
  color: '#eef7ff',
  borderRadius: 28,
  border: '1px solid rgba(255,255,255,0.08)',
  boxShadow: '0 28px 90px rgba(0,0,0,0.46)',
  display: 'flex',
  flexDirection: 'column'
};

const headerStyle: CSSProperties = {
  padding: '1.2rem 1.4rem 1rem',
  borderBottom: '1px solid rgba(255,255,255,0.07)',
  background: 'linear-gradient(180deg, rgba(17,27,46,0.98) 0%, rgba(10,18,32,0.98) 100%)'
};

const headerTopStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: '0.85rem',
  alignItems: 'center',
  marginBottom: '0.85rem',
  flexWrap: 'wrap'
};

const brandBlockStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.8rem'
};

const brandIconStyle: CSSProperties = {
  width: 46,
  height: 46,
  borderRadius: 16,
  background: 'linear-gradient(135deg, rgba(0,85,255,0.22), rgba(78,163,255,0.08))',
  color: '#4ea3ff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const titleStyle: CSSProperties = {
  fontSize: '1.7rem',
  fontWeight: 900,
  display: 'flex',
  alignItems: 'center',
  gap: '0.45rem',
  flexWrap: 'wrap'
};

const brandNameStyle: CSSProperties = {
  fontSize: '0.85rem',
  color: 'rgba(255,255,255,0.58)',
  fontWeight: 700
};

const priceBlockStyle: CSSProperties = {
  marginInlineStart: 'auto'
};

const priceLabelStyle: CSSProperties = {
  fontSize: '0.78rem',
  color: 'rgba(255,255,255,0.48)',
  fontWeight: 700
};

const priceValueStyle: CSSProperties = {
  fontSize: '1.45rem',
  fontWeight: 900,
  color: '#4ea3ff'
};

const closeButtonStyle: CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 999,
  border: '1px solid rgba(255,255,255,0.08)',
  background: 'rgba(255,255,255,0.04)',
  cursor: 'pointer',
  color: '#dbeafe'
};

const stepLabelStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
  textAlign: 'center',
  fontSize: '0.92rem'
};

const contentStyle: CSSProperties = {
  padding: '1.1rem',
  overflowY: 'auto',
  background: 'linear-gradient(180deg, rgba(8,15,28,0.96) 0%, rgba(5,10,20,0.98) 100%)'
};

const stepHeaderStyle: CSSProperties = {
  marginBottom: '0.9rem',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '1rem',
  flexWrap: 'wrap'
};

const stepTitleStyle: CSSProperties = {
  fontSize: '1.55rem',
  fontWeight: 900,
  marginBottom: 4,
  lineHeight: 1.1
};

const stepHintStyle: CSSProperties = {
  color: 'rgba(255,255,255,0.6)',
  fontSize: '0.92rem',
  maxWidth: 620
};

const stepBadgeStyle: CSSProperties = {
  padding: '0.45rem 0.7rem',
  borderRadius: 999,
  background: 'rgba(0,85,255,0.12)',
  border: '1px solid rgba(78,163,255,0.22)',
  fontSize: '0.8rem',
  fontWeight: 800,
  color: '#8cc7ff'
};

const durationGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '1rem'
};

const durationCardStyle: CSSProperties = {
  borderRadius: 26,
  padding: '1.5rem 1.05rem',
  cursor: 'pointer',
  textAlign: 'center'
};

const iconTileStyle: CSSProperties = {
  width: 62,
  height: 62,
  borderRadius: 20,
  margin: '0 auto 1rem',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
};

const durationTitleStyle: CSSProperties = {
  fontWeight: 900,
  fontSize: '1.35rem',
  marginBottom: 10
};

const durationPriceStyle: CSSProperties = {
  fontSize: '2rem',
  fontWeight: 900,
  color: '#22c55e',
  lineHeight: 1
};

const durationCurrencyStyle: CSSProperties = {
  color: '#61776a',
  marginTop: 6
};

const fieldWrapStyle: CSSProperties = {
  display: 'grid',
  gap: '0.5rem'
};

const fieldLabelStyle: CSSProperties = {
  fontWeight: 800,
  color: 'rgba(255,255,255,0.72)',
  fontSize: '0.88rem'
};

const inputStyle: CSSProperties = {
  width: '100%',
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.09)',
  background: 'rgba(12,20,34,0.92)',
  padding: '0.95rem 1rem',
  fontSize: '0.95rem',
  color: '#eef7ff',
  outline: 'none',
  fontFamily: 'inherit'
};

const inputShellStyle: CSSProperties = {
  width: '100%',
  borderRadius: 16,
  border: '1px solid rgba(255,255,255,0.09)',
  background: 'rgba(12,20,34,0.92)',
  padding: '0.85rem 0.95rem',
  display: 'flex',
  gap: '0.65rem',
  alignItems: 'center'
};

const inputFieldStyle: CSSProperties = {
  width: '100%',
  border: 'none',
  background: 'transparent',
  fontSize: '0.95rem',
  color: '#eef7ff',
  outline: 'none',
  fontFamily: 'inherit'
};

const timeGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
  gap: '0.75rem'
};

const choiceStyle: CSSProperties = {
  borderRadius: 18,
  border: '2px solid #dce7df',
  background: '#fff',
  padding: '1rem 0.8rem',
  fontSize: '1.05rem',
  fontWeight: 800,
  cursor: 'pointer'
};

const modeGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '1rem'
};

const modeCardStyle: CSSProperties = {
  borderRadius: 28,
  border: '2px solid #dce7df',
  background: '#fff',
  padding: '1.5rem',
  cursor: 'pointer',
  display: 'grid',
  gap: '0.75rem',
  textAlign: 'center'
};

function modeIconWrapStyle(active: boolean): CSSProperties {
  return {
    width: 72,
    height: 72,
    borderRadius: 24,
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: active ? 'rgba(0,85,255,0.18)' : 'rgba(255,255,255,0.05)'
  };
}

const modeTitleStyle: CSSProperties = {
  fontSize: '1.45rem',
  fontWeight: 900
};

const modeMetaStyle: CSSProperties = {
  color: 'rgba(255,255,255,0.62)',
  fontSize: '0.88rem',
  lineHeight: 1.45
};

const summaryCardStyle: CSSProperties = {
  borderRadius: 20,
  border: '1px solid rgba(255,255,255,0.09)',
  background: 'rgba(12,20,34,0.92)',
  padding: '1rem'
};

const footerStyle: CSSProperties = {
  padding: '0.85rem 1.1rem 1rem',
  borderTop: '1px solid rgba(255,255,255,0.07)',
  display: 'flex',
  justifyContent: 'space-between',
  gap: '1rem',
  alignItems: 'center',
  flexWrap: 'wrap',
  background: 'rgba(7,13,24,0.96)'
};

const backButtonStyle: CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: 'rgba(255,255,255,0.72)',
  fontWeight: 900,
  fontSize: '1rem',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.55rem'
};

const primaryButtonStyle: CSSProperties = {
  border: 'none',
  borderRadius: 16,
  background: 'linear-gradient(135deg, #0055ff, #2d8cff)',
  color: '#fff',
  fontWeight: 900,
  fontSize: '1rem',
  padding: '0.95rem 1.35rem',
  minWidth: 220,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.65rem',
  boxShadow: '0 18px 32px rgba(0,85,255,0.28)'
};

const errorTextStyle: CSSProperties = {
  color: '#ff8c8c',
  fontSize: '0.82rem',
  fontWeight: 700,
  marginTop: '0.2rem'
};
