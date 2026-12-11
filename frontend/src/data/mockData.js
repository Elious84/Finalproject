// Mock data for development and testing

// Direct messages between users (no group conversations)
export const mockDirectMessages = [
  {
    id: 1,
    user1_id: 1, // Current user
    user2_id: 2, // Alice Martin
    user2: {
      id: 2,
      name: "Alice Martin",
      email: "alice@startup.com",
      role: "Founder & CEO",
      has_image: false,
      image_path: null
    },
    last_message: {
      id: 3,
      content: "Merci pour votre intérêt pour notre projet !",
      sender_id: 2,
      created_at: "2025-01-08T10:30:00Z"
    },
    unread_count: 2,
    created_at: "2025-01-07T14:20:00Z",
    updated_at: "2025-01-08T10:30:00Z"
  },
  {
    id: 2,
    user1_id: 1, // Current user
    user2_id: 3, // Thomas Dubois
    user2: {
      id: 3,
      name: "Thomas Dubois",
      email: "thomas@techco.com",
      role: "CTO & Co-founder",
      has_image: false,
      image_path: null
    },
    last_message: {
      id: 8,
      content: "Nous pouvons organiser un appel cette semaine si vous voulez.",
      sender_id: 1,
      created_at: "2025-01-07T16:45:00Z"
    },
    unread_count: 0,
    created_at: "2025-01-06T09:15:00Z",
    updated_at: "2025-01-07T16:45:00Z"
  }
];

export const mockMessages = {
  1: [
    {
      id: 1,
      direct_message_id: 1,
      sender_id: 1,
      receiver_id: 2,
      content: "Bonjour, je suis très intéressé par votre projet dans le domaine de l'IA. Pourriez-vous me donner plus de détails ?",
      created_at: "2025-01-07T14:20:00Z"
    },
    {
      id: 2,
      direct_message_id: 1,
      sender_id: 2,
      receiver_id: 1,
      content: "Bonjour ! Merci pour votre message. Notre projet consiste à développer une plateforme d'IA pour l'analyse prédictive dans le secteur de la santé.",
      created_at: "2025-01-07T15:10:00Z"
    },
    {
      id: 3,
      direct_message_id: 1,
      sender_id: 2,
      receiver_id: 1,
      content: "Merci pour votre intérêt pour notre projet !",
      created_at: "2025-01-08T10:30:00Z"
    },
    {
      id: 9,
      direct_message_id: 1,
      sender_id: 1,
      receiver_id: 2,
      content: "C'est exactement ce que je recherche ! Quand pouvons-nous organiser une réunion ?",
      created_at: "2025-01-08T11:15:00Z"
    }
  ],
  2: [
    {
      id: 4,
      direct_message_id: 2,
      sender_id: 1,
      receiver_id: 3,
      content: "Salut Thomas, j'ai vu votre présentation hier, très impressionnant !",
      created_at: "2025-01-06T09:15:00Z"
    },
    {
      id: 5,
      direct_message_id: 2,
      sender_id: 3,
      receiver_id: 1,
      content: "Merci beaucoup ! Nous cherchons justement des partenaires pour la prochaine phase.",
      created_at: "2025-01-06T11:30:00Z"
    },
    {
      id: 6,
      direct_message_id: 2,
      sender_id: 1,
      receiver_id: 3,
      content: "Parfait, j'aimerais en savoir plus sur vos besoins en financement.",
      created_at: "2025-01-07T14:20:00Z"
    },
    {
      id: 7,
      direct_message_id: 2,
      sender_id: 3,
      receiver_id: 1,
      content: "Nous recherchons environ 500k€ pour le développement et l'équipe.",
      created_at: "2025-01-07T15:40:00Z"
    },
    {
      id: 8,
      direct_message_id: 2,
      sender_id: 1,
      receiver_id: 3,
      content: "Nous pouvons organiser un appel cette semaine si vous voulez.",
      created_at: "2025-01-07T16:45:00Z"
    },
    {
      id: 10,
      direct_message_id: 2,
      sender_id: 1,
      receiver_id: 3,
      content: "Je suis disponible mardi ou mercredi après-midi. Ça vous convient ?",
      created_at: "2025-01-08T09:30:00Z"
    }
  ]
};

export const mockFounders = [
  {
    id: 2,
    name: "Alice Martin",
    email: "alice@startup.com",
    role: "Founder & CEO",
    has_image: false,
    image_path: null
  },
  {
    id: 3,
    name: "Thomas Dubois",
    email: "thomas@techco.com",
    role: "CTO & Co-founder",
    has_image: false,
    image_path: null
  },
  {
    id: 4,
    name: "Sophie Laurent",
    email: "sophie@innovcorp.com",
    role: "Founder",
    has_image: false,
    image_path: null
  }
];

// Mock current user
export const mockCurrentUser = {
  id: 1,
  name: "Vous",
  firstname: "John",
  lastname: "Doe", 
  email: "user@example.com",
  role: "Entrepreneur",
  has_image: false,
  image_path: null
};

// Legacy export for compatibility (will be removed)
export const mockConversations = mockDirectMessages;
