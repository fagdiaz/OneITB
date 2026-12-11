using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Data.Migrations
{
    /// <inheritdoc />
    public partial class AddJobOfferCareersAppealsAndTickets : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsHighPriority",
                schema: "dbo",
                table: "JobOffers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "AppealCount",
                schema: "dbo",
                table: "Inquiries",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "AppealReason",
                schema: "dbo",
                table: "Inquiries",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AppealStatus",
                schema: "dbo",
                table: "Inquiries",
                type: "varchar(12)",
                unicode: false,
                maxLength: 12,
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "CanAuthorEdit",
                schema: "dbo",
                table: "Inquiries",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ModeratorAppealMessage",
                schema: "dbo",
                table: "Inquiries",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "JobOfferCareers",
                schema: "dbo",
                columns: table => new
                {
                    JobOfferId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CareerId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_JobOfferCareers", x => new { x.JobOfferId, x.CareerId });
                    table.ForeignKey(
                        name: "FK_JobOfferCareers_Careers_CareerId",
                        column: x => x.CareerId,
                        principalSchema: "dbo",
                        principalTable: "Careers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_JobOfferCareers_JobOffers_JobOfferId",
                        column: x => x.JobOfferId,
                        principalSchema: "dbo",
                        principalTable: "JobOffers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "SupportTickets",
                schema: "dbo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Subject = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    Status = table.Column<string>(type: "varchar(8)", unicode: false, maxLength: 8, nullable: false, defaultValue: "Pending"),
                    AdminResponse = table.Column<string>(type: "nvarchar(1500)", maxLength: 1500, nullable: true),
                    ResolvedByUserId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SupportTickets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SupportTickets_Users_ResolvedByUserId",
                        column: x => x.ResolvedByUserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_SupportTickets_Users_UserId",
                        column: x => x.UserId,
                        principalSchema: "dbo",
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_JobOffers_IsActive_IsHighPriority_CreatedAt_Id",
                schema: "dbo",
                table: "JobOffers",
                columns: new[] { "IsActive", "IsHighPriority", "CreatedAt", "Id" });

            migrationBuilder.CreateIndex(
                name: "IX_JobOfferCareers_CareerId",
                schema: "dbo",
                table: "JobOfferCareers",
                column: "CareerId");

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_CreatedAt",
                schema: "dbo",
                table: "SupportTickets",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_ResolvedByUserId",
                schema: "dbo",
                table: "SupportTickets",
                column: "ResolvedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_Status_CreatedAt",
                schema: "dbo",
                table: "SupportTickets",
                columns: new[] { "Status", "CreatedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_SupportTickets_UserId_CreatedAt",
                schema: "dbo",
                table: "SupportTickets",
                columns: new[] { "UserId", "CreatedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "JobOfferCareers",
                schema: "dbo");

            migrationBuilder.DropTable(
                name: "SupportTickets",
                schema: "dbo");

            migrationBuilder.DropIndex(
                name: "IX_JobOffers_IsActive_IsHighPriority_CreatedAt_Id",
                schema: "dbo",
                table: "JobOffers");

            migrationBuilder.DropColumn(
                name: "IsHighPriority",
                schema: "dbo",
                table: "JobOffers");

            migrationBuilder.DropColumn(
                name: "AppealCount",
                schema: "dbo",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "AppealReason",
                schema: "dbo",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "AppealStatus",
                schema: "dbo",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "CanAuthorEdit",
                schema: "dbo",
                table: "Inquiries");

            migrationBuilder.DropColumn(
                name: "ModeratorAppealMessage",
                schema: "dbo",
                table: "Inquiries");
        }
    }
}
