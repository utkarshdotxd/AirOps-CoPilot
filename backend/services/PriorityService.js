import { BusinessRule } from '../models/schemas.js';

export class PriorityService {
  /**
   * Classifies services by their priority based on business rules
   * @param {Array<string>} requestedServices - list of services requested by the flight
   * @returns {Promise<object>} Triage object: { critical: [], medium: [], low: [] }
   */
  static async triage(requestedServices = []) {
    try {
      const rules = await BusinessRule.find({});
      
      const triage = {
        critical: [],
        medium: [],
        low: []
      };

      // Map rules to a helper dictionary
      const ruleMap = {};
      rules.forEach(rule => {
        ruleMap[rule.service.toLowerCase()] = rule.priority;
      });

      // If no services were requested, classify all standard ones as context
      const servicesToClassify = requestedServices.length > 0 
        ? requestedServices 
        : ['Parking Stand', 'Fueling', 'Ground Crew', 'Security Check', 'Customs & Immigration', 'VIP Lounge', 'Catering'];

      servicesToClassify.forEach(service => {
        // Try exact match or partial match
        const normService = service.toLowerCase();
        let priority = 'LOW'; // default if not found

        for (const [ruleService, p] of Object.entries(ruleMap)) {
          if (normService.includes(ruleService) || ruleService.includes(normService)) {
            priority = p;
            break;
          }
        }

        if (priority === 'CRITICAL') {
          triage.critical.push(service);
        } else if (priority === 'MEDIUM') {
          triage.medium.push(service);
        } else {
          triage.low.push(service);
        }
      });

      return triage;
    } catch (error) {
      console.error('PriorityService triage error:', error);
      // Fallback categorization
      return {
        critical: ['Parking Stand', 'Fueling', 'Ground Crew'],
        medium: ['Security Check', 'Customs & Immigration'],
        low: ['VIP Lounge', 'Catering']
      };
    }
  }
}
