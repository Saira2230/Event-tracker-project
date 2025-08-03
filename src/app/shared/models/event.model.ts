export interface EventModel {
  id: string;
  title: string;
  type: string;
  date: string;
  status: string; // e.g. 'Assigned', 'Pending', 'Registered', 'Attended', 'Completed'
  location: string;
  description?: string;
  eventUserStatuses: { [userId: string]: string };
 isRegistered?: boolean;
  isAttended?: boolean;
  isCompleted?: boolean;
}
