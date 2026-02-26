import React from 'react';
import { SRS_SECTIONS } from '../../../../constants/srsSections';

const SectionNavigation = ({ sections, currentSection, onSelectSection }) => {
    const generatedNames = sections.map(s => s.section_name);

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600">
                <h3 className="font-medium text-white">SRS Sections</h3>
                <p className="text-xs text-blue-100 mt-1">
                    {sections.length} of {SRS_SECTIONS.length} generated
                </p>
            </div>
            <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {SRS_SECTIONS.map((section) => {
                    const isGenerated = generatedNames.includes(section.name);
                    const isSelected = currentSection === section.name;

                    return (
                        <button
                            key={section.name}
                            onClick={() => onSelectSection(section.name)}
                            className={`w-full px-4 py-3 flex items-center space-x-3 hover:bg-gray-50 transition-colors ${
                                isSelected ? 'bg-blue-50' : ''
                            }`}
                        >
                            <span className="text-2xl">{section.icon}</span>
                            <div className="flex-1 text-left">
                                <p className={`text-sm font-medium ${
                                    isSelected ? 'text-blue-700' : 'text-gray-700'
                                }`}>
                                    {section.name}
                                </p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {section.description}
                                </p>
                            </div>
                            {isGenerated ? (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
                                    ✓ Generated
                                </span>
                            ) : (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                    Pending
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default SectionNavigation;