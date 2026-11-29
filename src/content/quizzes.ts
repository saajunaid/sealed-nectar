import type { QuizQuestion } from '../schemas'
import qTimeline from './quizzes/timeline.json'
import qPeople from './quizzes/people.json'
import qPlaces from './quizzes/places.json'
import qCharacter from './quizzes/character.json'
import qCalendar from './quizzes/calendar.json'
import qOverview from './quizzes/overview.json'
import qStory from './quizzes/story.json'
export const quizzes = [...qOverview, ...qTimeline, ...qPeople, ...qPlaces, ...qCharacter, ...qCalendar, ...qStory] as unknown as QuizQuestion[]
