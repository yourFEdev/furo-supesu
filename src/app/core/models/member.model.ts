export type MemberRole = 'owner' | 'admin' | 'member';

export interface Member {
  id: string; // user id
  name: string;
  email: string;
  avatar: string | null;
  role?: MemberRole;
  joinedAt?: string;
}

export interface MemberListResponse {
  success: boolean;
  data: any[];
}

export interface MemberSearchResponse {
  success: boolean;
  data: Member[];
}

export interface InviteMemberResponse {
  success: boolean;
  data: Member;
}
