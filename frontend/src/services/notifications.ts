// Browser Notification Service
export class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';

  private constructor() {
    this.checkPermission();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private checkPermission(): void {
    if ('Notification' in window) {
      this.permission = Notification.permission;
    }
  }

  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (this.permission === 'granted') {
      return true;
    }

    if (this.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    this.permission = permission;
    return permission === 'granted';
  }

  public async showNotification(
    title: string,
    options: {
      body?: string;
      icon?: string;
      badge?: string;
      tag?: string;
      data?: any;
      requireInteraction?: boolean;
      silent?: boolean;
    } = {}
  ): Promise<boolean> {
    if (!await this.requestPermission()) {
      return false;
    }

    try {
      const notification = new Notification(title, {
        body: options.body,
        icon: options.icon || '/favicon.ico',
        badge: options.badge || '/favicon.ico',
        tag: options.tag || 'health-rag-notification',
        data: options.data,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false,
      });

      // Auto-close notification after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 5000);
      }

      // Handle notification click
      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        notification.close();
        
        // Handle custom data if provided
        if (options.data?.action) {
          this.handleNotificationAction(options.data.action, options.data);
        }
      };

      return true;
    } catch (error) {
      console.error('Failed to show notification:', error);
      return false;
    }
  }

  private handleNotificationAction(action: string, data: any): void {
    switch (action) {
      case 'open-chat':
        // Focus on chat interface
        const chatInput = document.querySelector('textarea[placeholder*="health question"]') as HTMLTextAreaElement;
        if (chatInput) {
          chatInput.focus();
        }
        break;
      case 'open-dashboard':
        // Switch to dashboard view
        const dashboardButton = document.querySelector('button[title*="Dashboard"]') as HTMLButtonElement;
        if (dashboardButton) {
          dashboardButton.click();
        }
        break;
      default:
        console.log('Unknown notification action:', action);
    }
  }

  public showHealthInsight(insight: string): void {
    this.showNotification('💡 Health Insight Available', {
      body: insight,
      tag: 'health-insight',
      requireInteraction: true,
      data: { action: 'open-dashboard' }
    });
  }

  public showChatResponse(): void {
    this.showNotification('🤖 Health Assistant Response', {
      body: 'Your health question has been answered',
      tag: 'chat-response',
      data: { action: 'open-chat' }
    });
  }

  public showSystemUpdate(message: string): void {
    this.showNotification('🔄 System Update', {
      body: message,
      tag: 'system-update',
      silent: true
    });
  }

  public showWelcomeNotification(): void {
    this.showNotification('👋 Welcome to Health RAG Assistant', {
      body: 'Your AI-powered health information system is ready to help!',
      tag: 'welcome',
      requireInteraction: false
    });
  }

  public isSupported(): boolean {
    return 'Notification' in window;
  }

  public getPermissionStatus(): NotificationPermission {
    return this.permission;
  }
}

export const notificationService = NotificationService.getInstance();
