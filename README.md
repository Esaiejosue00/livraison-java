# Cigogne, livraison de colis

Projet Java de programmation orientée objet et de modélisation UML.

Un **client** envoie un colis, un **administrateur** le confie à un livreur et gère les comptes, et le **livreur** le porte jusqu'au destinataire. Le prix dépend du type de colis, et chaque étape du trajet est enregistrée.

- **Backend :** Java 21, Spring Boot, base de données H2
- **Site :** Next.js, TypeScript, Tailwind CSS, Motion

## Lancer le projet

Il faut Java 21 (ou plus récent) et Node.js.

L'API, dans un premier terminal :

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Le site, dans un deuxième terminal :

```powershell
cd frontend
npm install
npm run dev
```

- Le site : http://localhost:3000
- Les routes de l'API (Swagger) : http://localhost:8080/swagger-ui.html

### Comptes de départ

Le mot de passe est `1234` pour tous.

| Identifiant | Nom | Rôle |
|---|---|---|
| `A001` | Nadia | Administrateur |
| `L002` | Karim | Livreur à vélo (10 kg au plus) |
| `L003` | Hind | Livreur en camionnette (500 kg au plus) |
| `C004` | Lina | Client |

### Ce que chacun peut faire sur le site

| Rôle | Comptes | Colis |
|---|---|---|
| Client | Créer le sien | Créer, voir, modifier et supprimer les siens |
| Livreur | | Voir ceux qu'on lui a confiés, les faire avancer |
| Administrateur | Créer, voir, modifier et supprimer | Créer, voir, modifier, supprimer et confier |

Quelques règles protègent les données : un colis confié ne se modifie plus, un colis chez un livreur ne se supprime pas, et un compte qui a encore des colis non plus.

### Lancer les tests

```powershell
cd backend
.\mvnw.cmd test
```

## Les notions du cours dans le code

| Notion | Où la voir |
|---|---|
| Classe abstraite | `Parcel`, `User`, `DeliveryException` |
| Héritage (`extends`, `super`) | `FragileParcel`, `Courier`, toutes les exceptions |
| Interface (`implements`) | `Chargeable` (tous les colis), `Insurable` (colis fragiles seulement) |
| Polymorphisme | `calculateFee()` et `update()` pour chaque colis, `canView()` pour chaque utilisateur |
| Redéfinition (`@Override`) | `getType()`, `getRole()`, `calculateFee()` |
| Surcharge | `getDisplayLabel()` et `getDisplayLabel(boolean)` dans `Parcel` |
| Encapsulation | attributs `private`, pas de `getPassword()`, copie de la liste dans `getEvents()` |
| `enum` avec attributs | `VehicleType`, `City`, `DeliveryStatus` |
| `throw` et `throws` | `Courier.checkCanCarry()`, puis `Parcel.assignTo()`, puis `DeliveryService.assign()` |
| Exceptions personnalisées | le dossier `exception` |
| Attraper les exceptions | `ApiExceptionHandler`, un seul endroit pour toute l'API |
| Vérification du type (`instanceof`) | `DeliveryService`, pour les rôles |
| Association et composition | `Parcel` avec `Customer` et `Courier` ; `Parcel` avec `TrackingEvent` |

### Le voyage d'une exception

L'administrateur confie un colis de 40 kg à Karim, qui est à vélo :

1. `Courier.checkCanCarry()` fait `throw new ParcelTooHeavyException(...)`.
2. `Parcel.assignTo()`, `DeliveryService.assign()` et `ParcelController.assign()` l'annoncent avec `throws` et la laissent passer.
3. `ApiExceptionHandler` l'attrape et envoie son nom et son message au site, qui les affiche.

Le colis n'a pas changé, car toutes les vérifications passent avant la première modification.

## Organisation du backend

| Dossier | Rôle |
|---|---|
| `model` | Les classes du sujet et leurs règles |
| `exception` | Les erreurs du projet |
| `repository` | L'accès à la base de données |
| `service` | Les actions : gérer les comptes, envoyer, confier, livrer |
| `controller` | Les routes de l'API |

## Diagrammes UML

Le projet Enterprise Architect est dans `uml/cigogne.qea`. Les mêmes sujets sont repris ci-dessous pour être lus sur GitHub.

### Cas d'utilisation

```mermaid
flowchart LR
    client["Client"]
    admin["Administrateur"]
    livreur["Livreur"]
    subgraph app["Livraison de colis"]
        compte(["Créer un compte"])
        prix(["Estimer un prix"])
        envoyer(["Envoyer un colis"])
        suivre(["Suivre ses colis"])
        modifier(["Modifier ou supprimer un colis"])
        login(["Se connecter"])
        voir(["Voir tous les colis"])
        confier(["Confier un colis à un livreur"])
        comptes(["Gérer les comptes"])
        partir(["Partir livrer"])
        livrer(["Marquer livré ou retourné"])
    end
    client --- compte
    client --- prix
    client --- envoyer
    client --- suivre
    client --- modifier
    client --- login
    admin --- login
    admin --- voir
    admin --- confier
    admin --- comptes
    admin --- envoyer
    admin --- modifier
    livreur --- login
    livreur --- partir
    livreur --- livrer
```

### Classes : les colis

```mermaid
classDiagram
    class Chargeable {
        <<interface>>
        +calculateFee() int
    }
    class Insurable {
        <<interface>>
        +getDeclaredValue() int
        +calculateInsurance() int
    }
    class Parcel {
        <<abstract>>
        -String id
        -String recipientName
        -City city
        -double weight
        -DeliveryStatus status
        +getType()* String
        #calculateBaseFee() int
        +assignTo(Courier, int) void
        +startDelivery() void
        +markDelivered() void
        +markReturned() void
        +update(String, City, double, int) void
        +checkCanDelete() void
        +getDisplayLabel() String
        +getDisplayLabel(boolean) String
    }
    class StandardParcel {
        +calculateFee() int
    }
    class FragileParcel {
        -int declaredValue
        +calculateFee() int
        +calculateInsurance() int
        +update(String, City, double, int) void
    }
    class RefrigeratedParcel {
        +int MAX_DISTANCE_KM$
        +calculateFee() int
        +update(String, City, double, int) void
    }
    class TrackingEvent {
        -Long id
        -DeliveryStatus status
        -LocalDateTime date
    }
    class DeliveryStatus {
        <<enumeration>>
        REGISTERED
        ASSIGNED
        IN_TRANSIT
        DELIVERED
        RETURNED
    }
    class City {
        <<enumeration>>
        -String label
        -int distanceKm
    }
    Chargeable <|.. Parcel
    Parcel <|-- StandardParcel
    Parcel <|-- FragileParcel
    Parcel <|-- RefrigeratedParcel
    Insurable <|.. FragileParcel
    Parcel "1" *-- "1..*" TrackingEvent : étapes
    Parcel --> DeliveryStatus
    Parcel --> City
```

### Classes : les utilisateurs

```mermaid
classDiagram
    class User {
        <<abstract>>
        -String id
        -String name
        -String password
        +getRole()* String
        +canView(Parcel)* boolean
        +checkPassword(String) boolean
        +update(String, String) void
    }
    class Customer
    class Admin
    class Courier {
        -VehicleType vehicle
        +checkCanCarry(Parcel, int) void
        +changeVehicle(VehicleType) void
    }
    class VehicleType {
        <<enumeration>>
        BIKE
        SCOOTER
        VAN
        -String label
        -double maxWeight
        -int maxParcels
    }
    class Parcel {
        <<abstract>>
    }
    User <|-- Customer
    User <|-- Courier
    User <|-- Admin
    Courier --> VehicleType
    Customer "1" <-- "0..*" Parcel : envoyé par
    Courier "0..1" <-- "0..*" Parcel : confié à
```

### Classes : les exceptions

```mermaid
classDiagram
    direction LR
    class DeliveryException {
        <<abstract>>
    }
    Exception <|-- DeliveryException
    DeliveryException <|-- InvalidParcelException
    DeliveryException <|-- ParcelTooHeavyException
    DeliveryException <|-- CourierUnavailableException
    DeliveryException <|-- InvalidStatusException
    DeliveryException <|-- NotFoundException
    DeliveryException <|-- InvalidCredentialsException
    DeliveryException <|-- InvalidAccountException
    DeliveryException <|-- NotLoggedInException
    DeliveryException <|-- ForbiddenActionException
```

### États d'un colis

```mermaid
stateDiagram-v2
    state "Enregistré" as REGISTERED
    state "Confié à un livreur" as ASSIGNED
    state "En route" as IN_TRANSIT
    state "Livré" as DELIVERED
    state "Retourné" as RETURNED
    [*] --> REGISTERED : envoi par le client
    REGISTERED --> ASSIGNED : assignTo()
    ASSIGNED --> IN_TRANSIT : startDelivery()
    IN_TRANSIT --> DELIVERED : markDelivered()
    IN_TRANSIT --> RETURNED : markReturned()
    DELIVERED --> [*]
    RETURNED --> [*]
```

### Séquence : confier un colis

```mermaid
sequenceDiagram
    actor Admin as Administrateur
    participant C as ParcelController
    participant S as DeliveryService
    participant R as ParcelRepository
    participant P as Parcel
    participant L as Courier
    Admin->>C: POST /api/parcels/P001/assign
    C->>S: assign(user, "P001", "L002")
    S->>S: requireAdmin(user)
    S->>R: findById("P001")
    R-->>S: parcel
    S->>P: assignTo(courier, activeParcels)
    P->>P: requireStatus(REGISTERED)
    P->>L: checkCanCarry(parcel, activeParcels)
    alt le livreur peut le prendre
        L-->>P: retour normal
        P-->>S: état ASSIGNED
        S->>R: save(parcel)
        S-->>C: parcel
        C-->>Admin: 200, le colis confié
    else le colis est trop lourd
        L-->>P: throw ParcelTooHeavyException
        P-->>S: throws
        S-->>C: throws
        C-->>Admin: 400, nom et message de l'exception
    end
```

## Améliorations possibles

- Chiffrer les mots de passe dans la base (ils y sont en clair pour l'instant).
- Laisser chacun changer son propre mot de passe.
- Prévenir le client par email quand son colis avance.
