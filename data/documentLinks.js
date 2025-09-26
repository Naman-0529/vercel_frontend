// Document linking data - connects processed documents to map features

export const documentLinks = {
  // Village ID -> Documents
  villages: {
    'jharia-village': [
      {
        id: 'DOC-JH-001',
        type: 'claim_application',
        title: 'Individual Forest Rights Claim - Ramesh Kumar',
        status: 'processed',
        ocr_confidence: 0.92,
        entities_extracted: ['claimant_name', 'area_claimed', 'survey_number'],
        upload_date: '2023-08-15',
        processing_date: '2023-08-16',
        file_url: '/documents/jharia-claim-001.pdf'
      },
      {
        id: 'DOC-JH-002', 
        type: 'survey_settlement',
        title: 'Village Survey Settlement Record',
        status: 'processed',
        ocr_confidence: 0.88,
        entities_extracted: ['boundaries', 'land_classification', 'ownership'],
        upload_date: '2023-07-20',
        processing_date: '2023-07-21',
        file_url: '/documents/jharia-survey.pdf'
      }
    ],
    'kanha-village': [
      {
        id: 'DOC-KN-001',
        type: 'community_claim',
        title: 'Community Forest Rights - Kanha Gram Sabha',
        status: 'processing',
        ocr_confidence: null,
        entities_extracted: [],
        upload_date: '2023-09-10',
        processing_date: null,
        file_url: '/documents/kanha-community-claim.pdf'
      }
    ],
    'simlipal-village': [
      {
        id: 'DOC-SP-001',
        type: 'title_deed',
        title: 'Forest Rights Title Deed',
        status: 'processed',
        ocr_confidence: 0.95,
        entities_extracted: ['holder_name', 'area_granted', 'conditions', 'validity'],
        upload_date: '2023-06-05',
        processing_date: '2023-06-06',
        file_url: '/documents/simlipal-title.pdf'
      },
      {
        id: 'DOC-SP-002',
        type: 'verification_report',
        title: 'Field Verification Report',
        status: 'processed',
        ocr_confidence: 0.91,
        entities_extracted: ['verification_officer', 'findings', 'recommendations'],
        upload_date: '2023-05-28',
        processing_date: '2023-05-29',
        file_url: '/documents/simlipal-verification.pdf'
      }
    ]
  },

  // Claim ID -> Documents
  claims: {
    'MP-BT-2023-001': [
      {
        id: 'DOC-CL-001',
        type: 'approval_letter',
        title: 'Claim Approval Notification',
        status: 'processed',
        ocr_confidence: 0.97,
        entities_extracted: ['approval_date', 'conditions', 'area_approved'],
        upload_date: '2023-09-01',
        processing_date: '2023-09-01',
        file_url: '/documents/mp-bt-approval.pdf'
      }
    ],
    'OD-MY-2023-045': [
      {
        id: 'DOC-CL-002',
        type: 'objection_notice',
        title: 'Objection and Hearing Notice',
        status: 'processed',
        ocr_confidence: 0.89,
        entities_extracted: ['objection_details', 'hearing_date', 'required_documents'],
        upload_date: '2023-08-25',
        processing_date: '2023-08-26',
        file_url: '/documents/od-my-objection.pdf'
      }
    ]
  },

  // Forest area -> Documents
  forests: {
    'kanha-buffer': [
      {
        id: 'DOC-FR-001',
        type: 'management_plan',
        title: 'Community Forest Management Plan',
        status: 'processed',
        ocr_confidence: 0.93,
        entities_extracted: ['conservation_measures', 'usage_rights', 'monitoring_plan'],
        upload_date: '2023-07-10',
        processing_date: '2023-07-11',
        file_url: '/documents/kanha-management.pdf'
      }
    ],
    'simlipal-reserve': [
      {
        id: 'DOC-FR-002',
        type: 'biodiversity_assessment',
        title: 'Biodiversity Impact Assessment',
        status: 'processed',
        ocr_confidence: 0.90,
        entities_extracted: ['species_list', 'habitat_mapping', 'conservation_status'],
        upload_date: '2023-06-15',
        processing_date: '2023-06-16',
        file_url: '/documents/simlipal-biodiversity.pdf'
      }
    ]
  }
};

// Helper functions for document operations
export const getDocumentsByFeature = (featureType, featureId) => {
  const normalizedId = featureId.toLowerCase().replace(/\s+/g, '-');
  return documentLinks[featureType]?.[normalizedId] || [];
};

export const getDocumentStatus = (doc) => {
  if (doc.status === 'processed') {
    return { color: 'green', icon: '✅', text: 'Processed' };
  } else if (doc.status === 'processing') {
    return { color: 'orange', icon: '⏳', text: 'Processing' };
  } else if (doc.status === 'failed') {
    return { color: 'red', icon: '❌', text: 'Failed' };
  }
  return { color: 'gray', icon: '📄', text: 'Uploaded' };
};

export const getOCRQuality = (confidence) => {
  if (!confidence) return { color: 'gray', text: 'Not processed' };
  if (confidence >= 0.9) return { color: 'green', text: 'Excellent' };
  if (confidence >= 0.8) return { color: 'blue', text: 'Good' };
  if (confidence >= 0.7) return { color: 'orange', text: 'Fair' };
  return { color: 'red', text: 'Poor' };
};
