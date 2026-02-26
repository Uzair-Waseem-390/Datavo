export const SRS_SECTIONS = [
    { 
        name: "Introduction", 
        order: 1, 
        description: "Project purpose, scope, and definitions",
        icon: "📋",
        color: "blue"
    },
    { 
        name: "System Overview", 
        order: 2,
        description: "High-level system description and context",
        icon: "🔭",
        color: "indigo"
    },
    { 
        name: "Actors", 
        order: 3, 
        description: "System users and external systems",
        icon: "👥",
        color: "purple"
    },
    { 
        name: "Functional Requirements", 
        order: 4, 
        description: "Core functionality and features",
        icon: "⚙️",
        color: "green"
    },
    { 
        name: "Non-Functional Requirements", 
        order: 5, 
        description: "Performance, security, usability",
        icon: "📊",
        color: "yellow"
    },
    { 
        name: "Data Requirements", 
        order: 6, 
        description: "Data entities and relationships",
        icon: "💾",
        color: "red"
    },
    { 
        name: "Constraints", 
        order: 7, 
        description: "Technical and business constraints",
        icon: "⚠️",
        color: "orange"
    },
    { 
        name: "Edge Cases", 
        order: 8, 
        description: "Error scenarios and boundary conditions",
        icon: "🔍",
        color: "pink"
    }
];

export const SRS_SECTION_NAMES = SRS_SECTIONS.map(s => s.name);

export const SECTION_COLORS = {
    "Introduction": "border-blue-500 bg-blue-50",
    "System Overview": "border-indigo-500 bg-indigo-50",
    "Actors": "border-purple-500 bg-purple-50",
    "Functional Requirements": "border-green-500 bg-green-50",
    "Non-Functional Requirements": "border-yellow-500 bg-yellow-50",
    "Data Requirements": "border-red-500 bg-red-50",
    "Constraints": "border-orange-500 bg-orange-50",
    "Edge Cases": "border-pink-500 bg-pink-50"
};