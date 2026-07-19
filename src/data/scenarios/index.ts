import { homeScenarios } from './home'
import { schoolScenarios } from './school'
import { townScenarios } from './town'

export const dialogueScenarios = [...schoolScenarios, ...homeScenarios, ...townScenarios]
export const dialogueScenarioById = new Map(dialogueScenarios.map((scenario) => [scenario.scenarioId, scenario]))
