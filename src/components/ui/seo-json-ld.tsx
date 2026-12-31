import React from 'react';

const siteUrl = 'https://glassgallery.my.id';
const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

export default function SEOJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        "name": "Azzar Budiyanto",
        "givenName": "Azzar",
        "familyName": "Budiyanto",
        "alternateName": "1999AZZAR",
        "url": siteUrl,
        "image": {
          "@type": "ImageObject",
          "url": `${siteUrl}/azzar.png`,
          "width": 1200,
          "height": 1200
        },
        "jobTitle": "Freelance Engineer & Full-Stack Developer",
        "worksFor": {
          "@type": "Organization",
          "name": "Independent Contractor"
        },
        "email": "azzar@glassgallery.my.id",
        "telephone": "+62 82232529804",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Jakarta",
          "addressCountry": "ID"
        },
        "affiliation": {
          "@type": "Organization",
          "name": "Braincore Indonesia"
        },
        "nationality": "Indonesian",
        "knowsLanguage": ["English", "Indonesian", "Arabic", "Javanese"],
        "knowsAbout": [
          "IoT Development", "Web Development", "Arduino Programming", "Python Programming",
          "JavaScript Development", "Embedded Systems", "Machine Learning", "Artificial Intelligence",
          "Full-Stack Development", "Mobile Development", "Database Management", "Cloud Computing", "DevOps",
          "ESP32", "Control Systems", "PID Control", "Linear Quadratic Regulator", "Model Context Protocol", "AI Agents"
        ],
        "hasOccupation": {
          "@type": "Occupation",
          "name": "Software Engineer",
          "occupationLocation": {
            "@type": "Place",
            "name": "Remote - Worldwide"
          },
          "skills": "IoT, Web Development, Arduino, Python, JavaScript, AI/ML, Embedded Systems"
        },
        "alumniOf": {
          "@type": "Organization",
          "name": "Indobot Academy"
        },
        "sameAs": [
          "https://github.com/1999AZZAR",
          "https://www.linkedin.com/in/azzar-budiyanto/", 
          "https://twitter.com/siapa_hayosiapa",
          "https://www.instagram.com/azzar_budiyanto/",
          "https://medium.com/@azzar_budiyanto",
          "https://wp.glassgallery.my.id/",
          "https://orcid.org/0009-0003-6856-7820",
          "https://wokwi.com/makers/azzar",
          "https://hela.my.id/",
          "https://github.com/Hela-Ecosystem",
          "https://github.com/lily-osp"
        ]
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        "url": siteUrl,
        "name": "Azzar Budiyanto Portfolio",
        "description": "Expert freelance engineer & full-stack developer portfolio showcasing IoT solutions, web development, and technical expertise",
        "publisher": { "@id": personId },
        "inLanguage": ["en", "id"]
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        "name": "Azzar Budiyanto Freelance Engineering Services",
        "provider": { "@id": personId },
        "serviceType": [
          "IoT Development", "Web Development", "Arduino Programming", 
          "Full-Stack Development", "Mobile App Development", "Embedded Systems",
          "AI/ML Solutions", "Technical Consulting", "Software Engineering"
        ],
        "areaServed": [
          { "@type": "City", "name": "Jakarta" },
          { "@type": "City", "name": "Yogyakarta" },
          "Worldwide"
        ],
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "Freelance Engineering Services",
          "itemListElement": [
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "IoT Development",
                "description": "Custom IoT solutions using Arduino, ESP32, sensors, and cloud integration"
              }
            },
            {
              "@type": "Offer", 
              "itemOffered": {
                "@type": "Service",
                "name": "Web Development",
                "description": "Full-stack web applications using modern frameworks and technologies"
              }
            }
          ]
        },
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Jakarta",
          "addressCountry": "ID"
        },
        "url": `${siteUrl}/services`,
        "telephone": "+62 82232529804",
        "email": "azzar@glassgallery.my.id"
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
