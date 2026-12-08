export class GeneralDataProvider {
    // Token recibido -> guarda la credencial -> memoria y localStorage
    static setToken (token) {
      localStorage.setItem('token', token);
      this.token = token;
    }
  
    static setUser (user) {
      localStorage.setItem('user', JSON.stringify(user));
    }
  
    // Token en memoria con respaldo en localStorage -> forma la credencial -> valor Bearer
    static getToken () {
      return (
        this.token ? 'Bearer ' + this.token : `Bearer ${localStorage.getItem('token') || ''}`
      );
    }
  
    // Token de sesión -> elimina la credencial -> memoria y localStorage
    static resetToken () {
      localStorage.removeItem('token');
      this.token = undefined;
    }
  
    static resetUser () {
      localStorage.removeItem('user');
    }
  }
