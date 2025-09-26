import React from 'react';

const About = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">About FRA Atlas</h1>
      </div>
      
      <div className="bg-dark-800 p-6 rounded-lg border border-dark-700">
        <div className="prose prose-invert max-w-none">
          <p className="text-dark-300 leading-relaxed">
            The FRA Atlas is an AI-powered WebGIS Decision Support System designed to monitor 
            and support the implementation of the Forest Rights Act (FRA) across Indian states.
          </p>
          
          <h3 className="text-xl font-semibold text-white mt-6 mb-3">Key Features</h3>
          <ul className="text-dark-300 space-y-2">
            <li>• Interactive mapping of FRA claims and implementations</li>
            <li>• Real-time dashboard with key statistics</li>
            <li>• Asset mapping and analysis capabilities</li>
            <li>• State-wise progress tracking</li>
          </ul>
          
          <h3 className="text-xl font-semibold text-white mt-6 mb-3">Covered States</h3>
          <ul className="text-dark-300 space-y-2">
            <li>• Madhya Pradesh</li>
            <li>• Odisha</li>
            <li>• Tripura</li>
            <li>• Telangana</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;
