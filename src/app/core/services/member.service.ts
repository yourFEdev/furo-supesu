import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  InviteMemberResponse,
  Member,
  MemberListResponse,
  MemberSearchResponse,
} from '../models/member.model';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getMembers(projectId: string): Observable<Member[]> {
    return this.http
      .get<MemberListResponse>(`${this.apiUrl}/projects/${projectId}/members`)
      .pipe(map((response) => response.data.map((item) => this.normalize(item))));
  }

  searchUsers(query: string, projectId: string): Observable<Member[]> {
    const params = new HttpParams().set('q', query).set('excludeProjectId', projectId);

    return this.http
      .get<MemberSearchResponse>(`${this.apiUrl}/users/search`, { params })
      .pipe(map((response) => response.data));
  }

  inviteMember(projectId: string, userId: string): Observable<Member> {
    return this.http
      .post<InviteMemberResponse>(`${this.apiUrl}/projects/${projectId}/members`, {
        userId,
        role: 'member',
      })
      .pipe(map((response) => response.data));
  }

  private normalize(item: any): Member {
    const user = item.user ?? item;

    return {
      id: user.id ?? item.userId,
      name: user.name,
      email: user.email,
      avatar: user.avatar ?? null,
      role: item.role,
      joinedAt: item.joinedAt ?? item.createdAt,
    };
  }
}
