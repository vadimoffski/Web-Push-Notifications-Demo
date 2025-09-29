import { Controller, Post, Get, Body, Param, Patch, Delete } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { LoggerService } from '../common/logger/logger.service';
import {
  ApiCreateCampaign,
  ApiGetAllCampaigns,
  ApiGetCampaignById,
  ApiUpdateCampaign,
  ApiPauseCampaign,
  ApiResumeCampaign,
  ApiDeleteCampaign,
} from './decorators/campaign-swagger.decorators';

@ApiTags('campaigns')
@Controller('api/campaigns')
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly logger: LoggerService,
  ) {}

  @ApiCreateCampaign()
  @Post()
  async createCampaign(@Body() createCampaignDto: CreateCampaignDto) {
    this.logger.log(`Creating new campaign: ${createCampaignDto.name}`, 'CampaignController');

    try {
      const campaign = await this.campaignService.createCampaign(createCampaignDto);

      this.logger.log(`Campaign created successfully: ${campaign._id}`, 'CampaignController');

      return {
        success: true,
        message: 'Campaign created successfully',
        campaign: {
          id: campaign._id,
          name: campaign.name,
          status: campaign.status,
          scheduledAt: campaign.scheduledAt,
          createdAt: campaign.createdAt,
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to create campaign: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiGetAllCampaigns()
  @Get()
  async getAllCampaigns() {
    this.logger.log('Fetching all campaigns', 'CampaignController');

    try {
      const campaigns = await this.campaignService.findAllCampaigns();

      this.logger.log(`Found ${campaigns.length} campaigns`, 'CampaignController');

      return {
        count: campaigns.length,
        campaigns: campaigns.map(campaign => ({
          id: campaign._id,
          name: campaign.name,
          title: campaign.title,
          body: campaign.body,
          status: campaign.status,
          totalSubscriptions: campaign.totalSubscriptions,
          successfulDeliveries: campaign.successfulDeliveries,
          failedDeliveries: campaign.failedDeliveries,
          scheduledAt: campaign.scheduledAt,
          startedAt: campaign.startedAt,
          completedAt: campaign.completedAt,
          createdAt: campaign.createdAt,
          errors: campaign.errors,
        })),
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch campaigns: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiGetCampaignById()
  @Get(':id')
  async getCampaignById(@Param('id') id: string) {
    this.logger.log(`Fetching campaign by ID: ${id}`, 'CampaignController');

    try {
      const campaign = await this.campaignService.findCampaignById(id);

      if (!campaign) {
        this.logger.warn(`Campaign not found: ${id}`, 'CampaignController');
        return {
          success: false,
          message: 'Campaign not found',
        };
      }

      this.logger.log(`Campaign found: ${id}`, 'CampaignController');

      return {
        success: true,
        campaign: {
          id: campaign._id,
          name: campaign.name,
          title: campaign.title,
          body: campaign.body,
          icon: campaign.icon,
          badge: campaign.badge,
          image: campaign.image,
          data: campaign.data,
          status: campaign.status,
          totalSubscriptions: campaign.totalSubscriptions,
          successfulDeliveries: campaign.successfulDeliveries,
          failedDeliveries: campaign.failedDeliveries,
          scheduledAt: campaign.scheduledAt,
          startedAt: campaign.startedAt,
          completedAt: campaign.completedAt,
          errors: campaign.errors,
          createdAt: campaign.createdAt,
          updatedAt: campaign.updatedAt,
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch campaign ${id}: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiPauseCampaign()
  @Patch(':id/pause')
  async pauseCampaign(@Param('id') id: string) {
    this.logger.log(`Pausing campaign: ${id}`, 'CampaignController');

    try {
      const success = await this.campaignService.pauseCampaign(id);

      this.logger.log(
        `Campaign pause ${success ? 'successful' : 'failed'}: ${id}`,
        'CampaignController',
      );

      return {
        success,
        message: success ? 'Campaign paused successfully' : 'Campaign cannot be paused',
      };
    } catch (error) {
      this.logger.error(
        `Failed to pause campaign ${id}: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiResumeCampaign()
  @Patch(':id/resume')
  async resumeCampaign(@Param('id') id: string) {
    this.logger.log(`Resuming campaign: ${id}`, 'CampaignController');

    try {
      const success = await this.campaignService.resumeCampaign(id);

      this.logger.log(
        `Campaign resume ${success ? 'successful' : 'failed'}: ${id}`,
        'CampaignController',
      );

      return {
        success,
        message: success ? 'Campaign resumed successfully' : 'Campaign cannot be resumed',
      };
    } catch (error) {
      this.logger.error(
        `Failed to resume campaign ${id}: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiUpdateCampaign()
  @Patch(':id')
  async updateCampaign(@Param('id') id: string, @Body() updateData: UpdateCampaignDto) {
    this.logger.log(`Updating campaign: ${id}`, 'CampaignController');

    try {
      const campaign = await this.campaignService.updateCampaign(id, updateData);

      if (!campaign) {
        this.logger.warn(`Campaign not found for update: ${id}`, 'CampaignController');
        return {
          success: false,
          message: 'Campaign not found',
        };
      }

      this.logger.log(`Campaign updated successfully: ${id}`, 'CampaignController');

      return {
        success: true,
        message: 'Campaign updated successfully',
        campaign: {
          id: campaign._id,
          name: campaign.name,
          title: campaign.title,
          body: campaign.body,
          status: campaign.status,
          createdAt: campaign.createdAt,
          scheduledAt: campaign.scheduledAt,
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to update campaign ${id}: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }

  @ApiDeleteCampaign()
  @Delete(':id')
  async deleteCampaign(@Param('id') id: string) {
    this.logger.log(`Deleting campaign: ${id}`, 'CampaignController');

    try {
      const success = await this.campaignService.deleteCampaign(id);

      if (!success) {
        this.logger.warn(`Campaign not found for deletion: ${id}`, 'CampaignController');
        return {
          success: false,
          message: 'Campaign not found',
        };
      }

      this.logger.log(`Campaign deleted successfully: ${id}`, 'CampaignController');

      return {
        success: true,
        message: 'Campaign deleted successfully',
      };
    } catch (error) {
      this.logger.error(
        `Failed to delete campaign ${id}: ${error.message}`,
        error.stack,
        'CampaignController',
      );
      throw error;
    }
  }
}
